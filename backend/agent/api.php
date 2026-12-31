<?php
declare(strict_types=1);
require_once __DIR__.'/retrieval.php';
require_once __DIR__.'/storage.php';
require_once __DIR__.'/agent.php';

function studioRequest(array $a):string {
    $id=field($a,'requestId',36);
    if(!preg_match('/^[a-f0-9-]{32,36}$/D',$id))fail(422,'Invalid request ID.');
    return $id;
}
function studioChat(PDO $db,int $uid,string $id):array {
    $chat=lookup($db,'SELECT id,title,archived,pinned FROM ai_conversations WHERE id=? AND user_id=?',[$id,$uid]);
    if(!$chat)fail(404,'Chat not found.');
    return $chat;
}
function studioProjects(PDO $db,int $uid,int $offset=0):array {
    return sql($db,"SELECT id,title,desktop,chat,updated_at FROM ai_projects WHERE user_id=? ORDER BY updated_at DESC,id LIMIT 40 OFFSET $offset",[$uid])->fetchAll();
}
function studioLibrary(PDO $db,int $uid,array $docs):array {
    $groups=['Favorites'=>[]];
    foreach(sql($db,'SELECT item_id FROM favorites WHERE user_id=?',[$uid]) as $r)
        if(isset($docs['web:'.$r['item_id']]))$groups['Favorites'][]='web:'.$r['item_id'];
    foreach(sql($db,'SELECT folder,item FROM mobile_library WHERE user_id=?',[$uid]) as $r)
        if(isset($docs['mobile:'.$r['item']]))$groups[$r['folder']][]='mobile:'.$r['item'];
    return $groups;
}
function studioPrefs(PDO $db,int $uid):array {
    return json_decode(lookup($db,'SELECT preferences FROM ai_preferences WHERE user_id=?',[$uid])['preferences']??'{}',true);
}
function studioApi(PDO $db,array $config,string $path):never {
    $uid=(int)($_SESSION['uid']??0);
    $method=$_SERVER['REQUEST_METHOD'];
    if($path==='/studio'){
        if(!in_array($method,['GET','HEAD'],true))fail(405,'Use GET.');
        if(!$uid){header('Location: /?view=login&next=%2Fstudio',true,303);exit;}
    }
    if(!$uid)fail(401,'Sign in first.');
    if(!mysqlMode($db))fail(503,'Studio requires MySQL.');
    $profile=lookup($db,"SELECT name FROM users JOIN profiles ON user_id=users.id WHERE user_id=? AND verified_at IS NOT NULL AND state='active'",[$uid]);
    if(!$profile){
        if($path==='/studio'){header('Location: /?view=account',true,303);exit;}
        fail(403,'Verify your account first.');
    }
    if($path==='/studio')servePage(__DIR__.'/../var/studio/index.html');
    $op=substr($path,12);
    if(($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')==='cross-site')fail(403,'Use the Studio app.');
    $read=in_array($op,['state','messages','file','project','zip','status'],true);
    if($method!==($read?'GET':'POST'))fail(405,'Unsupported method.');
    $a=$_GET;
    if(!$read){
        if(!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??''))fail(403,'Reload Studio.');
        if(!str_starts_with($_SERVER['CONTENT_TYPE']??'','application/json'))fail(415,'JSON expected.');
        $max=$op==='upload'?7050000:650000;
        if(($_SERVER['CONTENT_LENGTH']??0)>$max)fail(413,'Request too large.');
        $raw=file_get_contents('php://input',false,null,0,$max+1);
        if(strlen($raw)>$max||!is_array($a=json_decode($raw,true,20)))fail(422,'Invalid input.');
        limitAttempts($db,"studio:$uid",200);
    }
    $dir=$config['data'].'/studio-uploads/';
    $c=studioConfig();
    $pro=(bool)entitlement($db,$config);
    if($op==='status')reply(['csrf'=>$_SESSION['csrf']]);
    if($op==='upload')studioUpload($db,$uid,$dir,$a);
    if($op==='file'||$op==='detach'){
        $row=lookup($db,'SELECT id,name,mime,message FROM ai_attachments WHERE user_id=? AND id=?',[$uid,field($a,'id',32)]);
        if(!$row&&$op==='file')$row=studioAsset($db,$uid,$a['id']);
        if(!$row||!is_file($dir.$row['id']))fail(404,'File not found.');
        if($op==='detach'){
            if(!sql($db,'DELETE FROM ai_attachments WHERE id=? AND user_id=? AND message IS NULL',[$row['id'],$uid])->rowCount())fail(409,'Already attached.');
            unlink($dir.$row['id']);reply(['ok'=>true]);
        }
        if(isset($a['json']))reply(['data'=>base64_encode(file_get_contents($dir.$row['id']))]);
        header('Content-Type: '.$row['mime']);header('Content-Disposition: inline; filename="'.rawurlencode($row['name']).'"');
        readfile($dir.$row['id']);exit;
    }
    if($op==='preferences'){
        $prefs=['framework'=>studioTarget($a),'palette'=>studioClean(field($a,'palette',140,false)),'instructions'=>studioClean(field($a,'instructions',700,false))];
        $json=studioJson($prefs);
        sql($db,'INSERT INTO ai_preferences(user_id,preferences) VALUES(?,?) ON DUPLICATE KEY UPDATE preferences=?',[$uid,$json,$json]);
        reply($prefs);
    }
    if($op==='chat'){
        $action=field($a,'action',15);
        if($action==='create'){
            $id=studioRequest($a);
            $id=substr(hash('sha256',$uid.':'.$id),0,32);
            sql($db,'INSERT INTO ai_conversations(id,user_id,title) VALUES(?,?,?) ON DUPLICATE KEY UPDATE id=id',[$id,$uid,studioClean(field($a,'title',140))]);
        }else{
            $id=studioChat($db,$uid,field($a,'id',32))['id'];
            if($action==='delete'&&($a['confirm']??false)===true){
                $files=sql($db,'SELECT a.id FROM ai_attachments a JOIN ai_messages m ON m.id=a.message WHERE m.chat=? AND a.user_id=?',[$id,$uid])->fetchAll();
                sql($db,'DELETE FROM ai_conversations WHERE id=? AND user_id=?',[$id,$uid]);
                foreach($files as $f)@unlink($dir.$f['id']);
                reply(['ok'=>true]);
            }
            if($action==='rename')sql($db,'UPDATE ai_conversations SET title=? WHERE id=? AND user_id=?',[studioClean(field($a,'title',140)),$id,$uid]);
            elseif(in_array($action,['pinned','archived'],true)&&is_bool($a['value']??null))
                sql($db,"UPDATE ai_conversations SET $action=? WHERE id=? AND user_id=?",[(int)$a['value'],$id,$uid]);
            else fail(422,'Check the action.');
        }
        reply(studioChat($db,$uid,$id));
    }
    if($op==='save')studioSave($db,$uid,$a,$dir);
    if($op==='zip'||$op==='project'){
        $p=studioProject($db,$uid,field($a,'id',32),(int)($a['revision']??0));
        if($op==='zip')studioZip($p,isset($a['json']),$dir);
        reply($p);
    }
    if($op==='feedback'){
        $v=$a['value']??null;
        if(!in_array($v,[-1,0,1],true))fail(422,'Invalid rating.');
        sql($db,"UPDATE ai_messages m JOIN ai_conversations c ON c.id=m.chat SET m.feedback=? WHERE c.user_id=? AND m.id=? AND m.role='assistant'",[$v,$uid,(int)($a['id']??0)]);
        reply(['ok'=>true]);
    }
    $docs=array_filter(studioCatalog($db),fn($r)=>$pro||$r['level']==='Free');
    if($op==='messages'){
        $chat=studioChat($db,$uid,field($a,'id',32));
        $before=max(0,(int)($a['before']??PHP_INT_MAX));
        $messages=sql($db,"SELECT id,role,body,meta,feedback FROM ai_messages WHERE chat=? AND id<? ORDER BY id DESC LIMIT 24",[$chat['id'],$before])->fetchAll();
        foreach($messages as &$m){
            $m['meta']=json_decode($m['meta'],true);
            if(!$pro&&($m['meta']['restricted']??false)){
                $m['body']='This reply used a resource that is no longer accessible.';
                $m['meta']=[];
            }
            $m['attachments']=sql($db,'SELECT id,name,mime FROM ai_attachments WHERE message=? AND user_id=?',[$m['meta']['retry']??$m['id'],$uid])->fetchAll();
            $m['meta']['sources']=array_values(array_intersect_key($docs,array_flip($m['meta']['refs']??[])));
        }
        reply(['chat'=>$chat,'messages'=>array_reverse($messages),'projects'=>sql($db,'SELECT id,title FROM ai_projects WHERE user_id=? AND chat=? ORDER BY updated_at DESC',[$uid,$chat['id']])->fetchAll()]);
    }
    if($op==='state'){
        $q='%'.field($a,'q',120,false).'%';$offset=max(0,(int)($a['offset']??0));
        $chats=sql($db,"SELECT id,title,archived,pinned,updated_at FROM ai_conversations c WHERE user_id=? AND archived=? AND (LOWER(title) LIKE LOWER(?) OR EXISTS(SELECT 1 FROM ai_messages m WHERE m.chat=c.id AND LOWER(m.body) LIKE LOWER(?))) ORDER BY pinned DESC,updated_at DESC,id LIMIT 30 OFFSET $offset",[$uid,(int)(($a['archive']??'')==='1'),$q,$q])->fetchAll();
        $catalog=array_values(array_map(fn($r)=>array_diff_key($r,['content'=>true]),$docs));
        $quote=quotePlan($config,planPrice($db)*100);
        $payment=$quote?($quote['mode']==='live'?'PayPal · Visa / Mastercard':'Test checkout · PayPal · Visa / Mastercard'):'Checkout unavailable';
        reply($profile+compact('chats','catalog','payment')+['csrf'=>$_SESSION['csrf'],'ready'=>$c['ready'],'quota'=>studioQuota($db,$uid,$c,$pro),
            'projects'=>studioProjects($db,$uid,max(0,(int)($a['projects']??0))),'preferences'=>(object)studioPrefs($db,$uid),'favorites'=>studioLibrary($db,$uid,$docs)['Favorites']]);
    }
    if($op==='search')reply(['results'=>studioSearch($db,$docs,studioClean(field($a,'query',500)),$pro)]);
    if($op==='favorite'&&is_bool($a['add']??null)&&($a['confirm']??false)===true){
        $r=studioResource($docs,field($a,'id',110),$pro);
        [$type,$id]=explode(':',$r['id'],2);
        if($type==='guide')fail(422,'Select a resource first.');
        $mobile=$type==='mobile';
        if($a['add'])addFavorite($db,$mobile?"INSERT INTO mobile_library(user_id,item,folder) VALUES(?,?,'Favorites') ON DUPLICATE KEY UPDATE item=item":"INSERT INTO favorites(user_id,item_id) VALUES(?,?) ON DUPLICATE KEY UPDATE item_id=item_id",[$uid,$id]);
        else sql($db,$mobile?"DELETE FROM mobile_library WHERE user_id=? AND item=? AND folder='Favorites'":'DELETE FROM favorites WHERE user_id=? AND item_id=?',[$uid,$id]);
        reply(['ok'=>true]);
    }
    if($op==='send')studioSend($db,$uid,$config,$c,$docs,$a,$pro,$dir);
    fail(404,'Unknown operation.');
}
