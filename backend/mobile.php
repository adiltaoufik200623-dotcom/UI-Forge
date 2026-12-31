<?php
declare(strict_types=1);
require_once __DIR__.'/mobile-export.php';

function mobileStatic(string $path):never {
    if(!in_array($_SERVER['REQUEST_METHOD'],['GET','HEAD'],true))errorPage(405,'Use GET');
    if($path==='/mobile'){header('Location: /mobile/',true,308);exit;}
    $name=substr($path,8)?:'index.html';
    if(in_array($name,['oauth/google','oauth/github','oauth/done','oauth/cancelled'],true)){
        header('Cache-Control: private, no-store');
        header('Referrer-Policy: no-referrer');
        header("Content-Security-Policy: default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
        header('Content-Type: text/html; charset=utf-8');
        if($_SERVER['REQUEST_METHOD']==='GET')readfile(__DIR__.'/../mobile/build/web/login.html');
        exit;
    }
    $root=realpath(__DIR__.'/../mobile/build/web');
    $file=$root?realpath($root.'/'.$name):false;
    $types=['html'=>'text/html','js'=>'text/javascript','wasm'=>'application/wasm','json'=>'application/json','svg'=>'image/svg+xml','png'=>'image/png','webp'=>'image/webp','ttf'=>'font/ttf','otf'=>'font/otf','woff2'=>'font/woff2','bin'=>'application/octet-stream','frag'=>'application/octet-stream'];
    $ext=pathinfo($name,PATHINFO_EXTENSION);
    if(!$file || !is_file($file) || !str_starts_with($file,$root.'/') || !isset($types[$ext]) ||
       !preg_match('~^(?:index\.html|flutter(?:_bootstrap)?\.js|main\.dart\.js|manifest\.json|login\.js|cleanup\.js|favicon\.png|forge\.svg|(?:icons|fonts|canvaskit|assets)/[a-zA-Z0-9_./-]+)$~D',$name) ||
       str_contains($name,'..') || str_contains($name,'/lib/'))errorPage(404,'Not found');
    header('Cache-Control: private, no-store');
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src blob: 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self' data: blob:; connect-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'");
    header('Content-Type: '.$types[$ext]);
    header('Content-Length: '.filesize($file));
    if($_SERVER['REQUEST_METHOD']==='GET')readfile($file);
    exit;
}

function mobileOwner(PDO $db,array $config,bool $write=false):bool {
    return $write ? adminWriteSensitiveOk($db,$config) : adminAccess($db,$config);
}
function mobileBody():array {
    if(($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site'||!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??''))fail(403,'Refresh your session.');
    if(strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json')fail(415,'Expected JSON.');
    $raw=file_get_contents('php://input',false,null,0,4097);
    if(strlen($raw)>4096)fail(413,'Request too large.');
    $data=json_decode($raw,true,5);
    if(!is_array($data)||!str_starts_with(ltrim($raw),'{'))fail(400,'Invalid JSON.');
    return $data;
}
function mobileFields(array $data,array $allowed):void {
    if(array_diff(array_keys($data),$allowed))fail(422,'Unexpected field.');
}
function mobileLibrary(PDO $db,int $uid):array {
    $library=$designs=[];
    foreach(sql($db,'SELECT l.item,folder,style_json FROM mobile_library l JOIN mobile_catalog c ON c.id=l.item WHERE user_id=? AND visible=1 ORDER BY folder,item',[$uid]) as $r){
        $library[$r['folder']][]=$r['item'];
        if($r['style_json']!==null)$designs[$r['item']]=json_decode($r['style_json']);
    }
    return ['library'=>(object)$library,'designs'=>(object)$designs];
}
function mobileRows(PDO $db,bool $admin):array {
    $rows=[];
    $query=$admin ? "SELECT m.*,COALESCE(d.n,0) downloads FROM mobile_catalog m
        LEFT JOIN (SELECT item_id,COUNT(*) n FROM downloads WHERE item_id LIKE 'mobile:%' GROUP BY item_id) d
        ON d.item_id=CONCAT('mobile:',m.id) ORDER BY m.kind,m.title"
        : 'SELECT * FROM mobile_catalog ORDER BY kind,title';
    foreach($db->query($query) as $r){
        if(!$admin && !$r['visible'])continue;
        $r['visible']=(bool)$r['visible'];$r['premium']=false;
        $rows[]=$r;
    }
    return $rows;
}
function mobileApi(string $path,string $method,PDO $db,array $config):never {
    if(!mysqlMode($db))fail(503,'MySQL required.');
    $op=substr($path,12);
    $methods=['state'=>['GET'],'admin'=>['GET','POST'],'pair'=>['POST'],'save'=>['POST'],'authorize'=>['GET'],
              'detail'=>['GET'],'media'=>['GET'],'source'=>['POST'],'zip'=>['POST']];
    if(!isset($methods[$op]))fail(404,'Unknown action.');
    if(!in_array($method,$methods[$op],true))fail(405,'Invalid method.');
    $post=$method==='POST';
    $uid=(int)($_SESSION['uid']??0);
    if($op==='authorize')mobileAuthorize($db,$config);
    if($op==='pair')mobilePair($db,$config,mobileBody());
    if(!$uid)fail(401,'Sign in required.');
    if(!lookup($db,"SELECT user_id FROM profiles WHERE user_id=? AND state='active' AND verified_at IS NOT NULL",[$uid]))fail(403,'Verify your email first.');
    $admin=mobileOwner($db,$config,true);
    $input=$post?mobileBody():$_GET;
    if($post && $_GET)fail(422,'Unexpected query.');
    limitAttempts($db,'mobile:'.$op.':'.$uid,match($op){'zip'=>30,'source'=>120,'admin'=>120,default=>300});
    if($op==='state'){
        mobileFields($input,[]);
        $rows=mobileRows($db,false);
        reply(mobileLibrary($db,$uid)+['items'=>$rows,'owner'=>$admin,
            'canVerify'=>ownerId($db)===$uid,
            'factorConfigured'=>ownerId($db)===$uid && (is_readable($config['data'].'/owner.key') ||
                (int)lookup($db,'SELECT JSON_LENGTH(recovery) AS n FROM roles WHERE user_id=?',[$uid])['n']>0),
            'settings'=>(object)array_column($rows,'visible','id'),'csrf'=>$_SESSION['csrf']]);
    }
    if($op==='admin'){
        if(!mobileOwner($db,$config,$post))fail(403,'Recent owner verification required.');
        mobileFields($input,$post?['item','visible']:[]);
        if($post){
            $item=$input['item']??null;
            if(!is_string($item)||!is_bool($input['visible']??null)||!lookup($db,'SELECT id FROM mobile_catalog WHERE id=?',[$item]))fail(422,'Invalid visibility.');
            $db->beginTransaction();
            sql($db,'UPDATE mobile_catalog SET visible=? WHERE id=?',[(int)$input['visible'],$item]);
            sql($db,"INSERT INTO admin_logs(actor,action,target) VALUES(?,'mobile_visibility',?)",[$uid,$item.':'.(int)$input['visible']]);
            $db->commit();
        }
        reply(['items'=>mobileRows($db,true),'users'=>(int)$db->query('SELECT COUNT(*) FROM users')->fetchColumn(),
            'saved'=>(int)$db->query('SELECT COUNT(*) FROM mobile_library')->fetchColumn()]);
    }
    $id=$input['item']??null;
    if(!is_string($id)||!preg_match('/^[a-z0-9_]{1,64}$/D',$id))fail(422,'Invalid item.');
    $row=lookup($db,'SELECT * FROM mobile_catalog WHERE id=? AND visible=1',[$id]);
    if(!$row)fail(404,'Item unavailable.');
    if($op!=='save')mobileResource($db,$uid,$op,$id,$input);
    mobileFields($input,['item','group','add','design']);
    $folder=$input['group']??null;
    if(!is_string($folder)||trim($folder)!==$folder||!preg_match('/^[^\p{C}]{1,30}$/uD',$folder)||!is_bool($input['add']??null))fail(422,'Invalid collection.');
    $style=null;
    if($folder==='Desktop'&&$input['add'])$style=json_encode(mobileStyle($input['design']??null),JSON_THROW_ON_ERROR);
    elseif(array_key_exists('design',$input))fail(422,'Unexpected style.');
    if($input['add']){
        $query='INSERT INTO mobile_library(user_id,item,folder,style_json) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE style_json=?';
        $args=[$uid,$id,$folder,$style,$style];
        if($folder==='Favorites')addFavorite($db,$query,$args);
        else sql($db,$query,$args);
    }
    else sql($db,'DELETE FROM mobile_library WHERE user_id=? AND item=? AND folder=?',[$uid,$id,$folder]);
    reply(mobileLibrary($db,$uid));
}
