<?php
declare(strict_types=1);
require_once __DIR__.'/../machine-learning/bridge.php';
const ML_CLASSES=['bouton','carte','formulaire','modale','navigation','tableau'];
function mlVersion():string {
    return substr(hash_file('sha256',__DIR__.'/../machine-learning/model.json'),0,16);
}
function mlHealth():array {
    $ch=curl_init('http://127.0.0.1:8765/health');
    curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT_MS=>650,CURLOPT_PROXY=>'']);
    $r=json_decode((string)curl_exec($ch),true);
    return ['ok'=>($r['ok']??false)===true && ($r['version']??'')===mlVersion(),'version'=>mlVersion()];
}
function mlCatalog(PDO $db,string $platform,bool $admin=false):array {
    $source=$platform==='web'?"SELECT id,name FROM (".catalogSql().") x WHERE format='component'".($admin?'':" AND status='published' AND archived=0"):
        "SELECT id,title AS name FROM mobile_catalog WHERE kind='component'".($admin?'':" AND visible=1");
    return sql($db,"SELECT x.id,x.name,m.category FROM ($source) x LEFT JOIN ml_mapping m ON m.item=x.id AND m.platform=? AND m.enabled=1 ORDER BY x.name",[$platform])->fetchAll();
}
function mlApi(PDO $db,array $config,string $path):never {
    $uid=(int)($_SESSION['uid']??0);
    if(!$uid)fail(401,'Sign in required.');
    if(!lookup($db,"SELECT user_id FROM profiles WHERE user_id=? AND state='active' AND verified_at IS NOT NULL",[$uid]))fail(403,'Verify your email.');
    $admin=str_starts_with($path,'/api/admin/');
    if($admin&&!adminAccess($db,$config))fail(403,'Owner required.');
    $action=substr($path,strrpos($path,'/')+1);
    $search=$path==='/api/search';
    if($search)$action='predict';
    $post=in_array($action,['predict','feedback','mapping','manage'],true);
    if($_SERVER['REQUEST_METHOD']!==($post?'POST':'GET'))fail(405,'Invalid method.');
    limitAttempts($db,'intelligence:'.$uid.':'.$action,$action==='predict'?90:240);
    if($admin){
        if($action==='health')reply(mlHealth());
        if($action==='metrics'){
            $history=__DIR__.'/var/ml-history.jsonl';
            $runs=is_file($history)?array_map(fn($line)=>json_decode($line,true),array_slice(file($history,FILE_IGNORE_NEW_LINES),-20)):[];
            reply(json_decode(file_get_contents(__DIR__.'/../machine-learning/metrics.json'),true)+mlHealth()+['runs'=>$runs]);
        }
        if($action==='statistics')reply(forgeAnalytics($db,$config));
        if($action==='mappings')reply(['web'=>mlCatalog($db,'web',true),'mobile'=>mlCatalog($db,'mobile',true)]);
        if(!$post)fail(404,'Unknown action.');
    }elseif(!in_array($action,['predict','feedback'],true))fail(404,'Unknown action.');
    if($_GET)fail(422,'Use a JSON body.');
    $body=mobileBody();
    if($action==='feedback'){
        mobileFields($body,['ticket','selected','helpful','item']);
        $ticket=field($body,'ticket',48);
        $entry=$_SESSION['ml'][$ticket]??null;
        if(!$entry)fail(403,'Expired feedback.');
        if(count($body)!==2)fail(422,'Choose one response.');
        if(is_bool($body['helpful']??null))sql($db,'UPDATE ml_search SET helpful=? WHERE id=?',[(int)$body['helpful'],$entry['id']]);
        elseif(in_array($body['selected']??null,$entry['labels'],true))sql($db,'UPDATE ml_search SET selected=? WHERE id=?',[$body['selected'],$entry['id']]);
        elseif(is_string($body['item']??null)&&isset($entry['items'][$body['item']]))
            sql($db,'UPDATE ml_search SET selected=?,selected_item=? WHERE id=?',[$entry['items'][$body['item']],$body['item'],$entry['id']]);
        else fail(422,'Invalid feedback.');
        reply(['ok'=>true]);
    }
    if($admin && $action==='manage'){
        if(($body['action']??'')==='notifications'){
            if(!adminWriteSensitiveOk($db,$config))fail(403,'Verify again.');
            mobileFields($body,['action','enabled']);
            if(!is_bool($body['enabled']??null))fail(422,'Invalid setting.');
            $db->beginTransaction();
            sql($db,"INSERT INTO settings(code,content) VALUES('public',JSON_OBJECT('notifications',CAST(? AS JSON))) ON DUPLICATE KEY UPDATE content=JSON_SET(content,'$.notifications',CAST(? AS JSON))",array_fill(0,2,json_encode($body['enabled'])));
            sql($db,"INSERT INTO admin_logs(actor,action,target) VALUES(?,'settings','notifications')",[$uid]);
            $db->commit();reply(['ok'=>true]);
        }
        mobileFields($body,['action','id','days']);
        if(!in_array($body['action']??null,['suspend','activate','revoke','gift','remove-gift'],true))fail(422,'Invalid action.');
        adminWrite($db,$config,$body);
    }
    $platform=$body['platform']??'web';
    if(!in_array($platform,['web','mobile'],true))fail(422,'Unknown platform.');
    if($admin && $action==='mapping'){
        if(!adminWriteSensitiveOk($db,$config))fail(403,'Verify again.');
        mobileFields($body,['platform','item','category']);
        $item=field($body,'item',96);$key=$body['category']??null;
        if(!in_array($item,array_column(mlCatalog($db,$platform,true),'id'),true)||!in_array($key,[...ML_CLASSES,''],true))fail(422,'Invalid mapping.');
        $db->beginTransaction();
        sql($db,'INSERT INTO ml_mapping(platform,item,category,enabled) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE category=?,enabled=?',[$platform,$item,$key?:'carte',(int)!!$key,$key?:'carte',(int)!!$key]);
        sql($db,"INSERT INTO admin_logs(actor,action,target) VALUES(?,'ml_mapping',?)",[$uid,"$platform:$item:$key"]);
        $db->commit();reply(['ok'=>true]);
    }
    if($action!=='predict')fail(404,'Unknown action.');
    mobileFields($body,['description','platform']);
    $text=field($body,'description',500);
    if($search && (mb_strlen($text)<3 || preg_match('/\b(template|website|site web|landing page|3d|portfolio)\b/iu',$text)))reply(['ids'=>[]]);
    $start=hrtime(true);
    try{
        $result=uiForgePredict($text);
    }
    catch(InvalidArgumentException){if($search)reply(['ids'=>[]]);fail(422,'Précisez votre demande en français.');}
    catch(Throwable){if($search)reply(['ids'=>[]]);fail(503,'Search unavailable.');}
    $ms=round((hrtime(true)-$start)/1e6,3);
    $labels=array_column($result['top3'],'categorie');
    $matches=array_fill_keys($labels,[]);
    foreach(mlCatalog($db,$platform) as $row)if(isset($matches[$row['category']]))$matches[$row['category']][]=['id'=>$row['id'],'name'=>$row['name']];
    if($search){
        $rank=[];
        // Only break ties within a predicted group using known catalog vocabulary.
        $aliases=[
            '3'=>'connexion login email mot passe','sign_in'=>'connexion login email mot passe',
            'slide_confirm'=>'confirmer confirmation payer paiement acheter glisser',
            'block-billing'=>'paiement payer tarif acheter','0'=>'arrondi bouton',
            'block-stride'=>'produit prix image','block-dock'=>'navbar menu navigation',
            'block-atlas'=>'logo responsive navigation','tab_dock'=>'menu responsive navigation navbar logo',
            'delete_dialog'=>'confirmation supprimer fenetre','block-paginator'=>'pagination tableau',
            'order_archive'=>'tableau commande pagination','block-bag'=>'fenetre modale panier',
        ];
        $words=preg_split('/[^a-z0-9]+/',strtolower(iconv('UTF-8','ASCII//TRANSLIT//IGNORE',$text)),-1,PREG_SPLIT_NO_EMPTY);
        $hints=['paiement'=>'pay','payer'=>'pay','acheter'=>'checkout','connexion'=>'sign','confirmation'=>'confirm','supprimer'=>'delete','pagination'=>'pag','menu'=>'nav','navbar'=>'nav','produit'=>'product','adresse'=>'address','mot'=>'password','commande'=>'order'];
        foreach($result['top3'] as $i=>$choice){
            $score=$choice['probabilite'];
            if($i>0 && $score<0.14)continue;
            foreach($matches[$choice['categorie']] as $r){
                $haystack=strtolower($r['id'].' '.$r['name']);
                $value=$score;
                foreach(array_unique($words) as $word)if(strlen($word)>2 && str_contains($haystack,$hints[$word]??$word))$value+=.2;
                if(isset($aliases[$r['id']]))$value+=.25*count(array_intersect(array_unique($words),explode(' ',$aliases[$r['id']])));
                $rank[$r['id']]=$value;
            }
        }
        arsort($rank,SORT_NUMERIC);
        $ids=array_map('strval',array_keys($rank));
    }
    if(!$admin){
        sql($db,'INSERT INTO ml_search(platform,category,scores,latency_ms,version,empty_result) VALUES(?,?,?,?,?,?)',
            [$platform,$result['categorie'],json_encode($result['top3']),$ms,$result['version'],(int)!$matches[$labels[0]]]);
        $ticket=bin2hex(random_bytes(16));
        $items=[];
        foreach($matches as $group=>$list)foreach($list as $r)$items[$r['id']]=$group;
        $_SESSION['ml'][$ticket]=['id'=>$db->lastInsertId(),'labels'=>$labels,'items'=>$items];
        $_SESSION['ml']=array_slice($_SESSION['ml'],-24,null,true);
        $result['ticket']=$ticket;
    }
    if($search)reply(compact('ids'));
    reply($result+compact('matches','ms'));
}

function forgeAnalytics(PDO $db,array $config):array {
    $from=field($_GET,'from',10,false)?:gmdate('Y-m-d',time()-29*86400);
    $to=field($_GET,'to',10,false)?:gmdate('Y-m-d');
    foreach([$from,$to] as $day)if(!preg_match('/^\d{4}-\d\d-\d\d$/D',$day)||gmdate('Y-m-d',strtotime($day)?:0)!==$day)fail(422,'Invalid dates.');
    if($from>$to||strtotime($to)-strtotime($from)>366*86400)fail(422,'Select up to one year.');
    $range=[$from,$to.' 23:59:59'];
    $totals=lookup($db,"SELECT COUNT(*) users,COUNT(IF(u.created_at>=CURDATE(),1,NULL)) today,
        COUNT(IF(p.state='active' AND EXISTS(SELECT 1 FROM sessions s WHERE s.user_id=u.id AND s.last_seen>NOW()-INTERVAL 7 DAY),1,NULL)) active,
        COUNT(IF(p.state='active' AND (p.gift_until>NOW() OR EXISTS(SELECT 1 FROM subscriptions s JOIN payments t ON t.id=s.payment_id WHERE s.user_id=u.id AND s.status='active' AND s.starts_at<=NOW() AND s.expires_at>NOW() AND t.mode='live' AND t.status='paid')),1,NULL)) premium,
        (SELECT COUNT(*) FROM templates)+(SELECT COUNT(*) FROM mobile_catalog WHERE kind='template') templates,
        (SELECT COUNT(*) FROM components)+(SELECT COUNT(*) FROM mobile_catalog WHERE kind='component') components,
        (SELECT COUNT(*) FROM favorites)+(SELECT COUNT(*) FROM mobile_library WHERE folder='Favorites') favorites,
        (SELECT COUNT(*) FROM downloads) downloads,
        (SELECT COUNT(*) FROM ml_search) searches
        FROM users u LEFT JOIN profiles p ON u.id=p.user_id WHERE COALESCE(p.state,'active')<>'deleted'",[]);
    // The order-time MAD quote is immutable. Never reprice earlier sales with today's exchange rate.
    $sales="SELECT p.paid_at,CASE WHEN p.currency='MAD' THEN p.amount
        ELSE CAST(s.content->>'$.centimes' AS DECIMAL(16,2))/100 END mad
        FROM payments p LEFT JOIN settings s ON s.code=CONCAT('mad:',p.id)
        WHERE p.mode='live' AND p.status='paid'";
    $totals+=lookup($db,"SELECT COALESCE(SUM(mad),0) revenue,COALESCE(SUM(IF(paid_at>=DATE_FORMAT(NOW(),'%Y-%m-01'),mad,0)),0) month,
        COUNT(*) sales,COUNT(*)-COUNT(mad) unpriced FROM ($sales) paid",[]);
    $totals+=lookup($db,"SELECT COUNT(*) subscriptions FROM subscriptions s JOIN payments p ON s.payment_id=p.id
        WHERE s.status='active' AND s.starts_at<=NOW() AND s.expires_at>NOW() AND p.mode='live' AND p.status='paid'",[]);
    $previousStart=gmdate('Y-m-d',strtotime($from)-(strtotime($to)-strtotime($from)+86400));
    $previous=lookup($db,"SELECT (SELECT COUNT(*) FROM users WHERE created_at>=? AND created_at<?) users,
        COALESCE(SUM(mad),0) revenue,COUNT(*)-COUNT(mad) unpriced FROM ($sales) paid WHERE paid_at>=? AND paid_at<?",[$previousStart,$from,$previousStart,$from]);
    $series=[];
    for($day=$from;$day<=$to;$day=gmdate('Y-m-d',strtotime($day)+86400))
        $series[$day]=['day'=>$day,'users'=>0,'revenue'=>0,'unpriced'=>0,'downloads'=>0,'mobileDownloads'=>0,'active'=>0,'premium'=>0,'favorites'=>0,'searches'=>0,'web'=>0,'mobile'=>0];
    foreach([
        'SELECT DATE(created_at) day, COUNT(*) users FROM users WHERE created_at',
        "SELECT DATE(paid_at) day,COALESCE(SUM(mad),0) revenue,COUNT(*)-COUNT(mad) unpriced FROM ($sales) paid WHERE paid_at",
        "SELECT DATE(requested_at) day,COUNT(*) downloads,SUM(item_id LIKE 'mobile:%') mobileDownloads FROM downloads WHERE requested_at",
        "SELECT DATE(last_seen) day,COUNT(*) active FROM (SELECT s.user_id,MAX(s.last_seen) last_seen FROM sessions s JOIN profiles p ON p.user_id=s.user_id WHERE p.state='active' GROUP BY s.user_id) visits WHERE last_seen",
        "SELECT DATE(s.starts_at) day,COUNT(*) premium FROM subscriptions s JOIN payments p ON p.id=s.payment_id WHERE p.mode='live' AND p.status='paid' AND s.starts_at",
        "SELECT DATE(created_at) day,COUNT(*) searches,SUM(platform='web') web,SUM(platform='mobile') mobile FROM ml_search WHERE created_at"
    ] as $query)
        foreach(sql($db,$query.' BETWEEN ? AND ? GROUP BY day',$range) as $r)$series[$r['day']]=array_replace($series[$r['day']],$r);
    foreach(sql($db,"SELECT SUBSTRING(code,11) day,content->>'$.n' n FROM settings WHERE code BETWEEN ? AND ?",['favorites:'.$from,'favorites:'.$to]) as $r)
        if(isset($series[$r['day']]))$series[$r['day']]['favorites']=(int)$r['n'];
    foreach(sql($db,"SELECT SUBSTRING(code,5) day,content->>'$.bytes' volume FROM settings WHERE code BETWEEN ? AND ?",['zip:'.$from,'zip:'.$to]) as $r)
        if(isset($series[$r['day']]))$series[$r['day']]['bytes']=(int)$r['volume'];
    $series=array_values($series);
    $ml=lookup($db,'SELECT COUNT(*) n,ROUND(AVG(latency_ms),2) ms,COUNT(helpful) votes,COALESCE(SUM(helpful),0) positive,COUNT(selected_item) opened,COUNT(selected) selections,COALESCE(SUM(empty_result),0) misses FROM ml_search WHERE created_at BETWEEN ? AND ?',$range);
    $categories=sql($db,'SELECT category label,COUNT(*) n FROM ml_search WHERE created_at BETWEEN ? AND ? GROUP BY category ORDER BY n DESC',$range)->fetchAll();
    $methods=sql($db,"SELECT method,currency,status,COUNT(*) n,SUM(amount) amount FROM payments WHERE mode='live' AND created_at BETWEEN ? AND ? GROUP BY method,currency,status",$range)->fetchAll();
    $ranks=[];
    foreach(['components','templates'] as $table){
        $kind=rtrim($table,'s');
        $ranks[$table]=sql($db,"SELECT COALESCE(c.name,m.title) label,COUNT(*) n FROM downloads d LEFT JOIN $table c ON c.id=d.item_id LEFT JOIN mobile_catalog m ON CONCAT('mobile:',m.id)=d.item_id AND m.kind=? WHERE requested_at BETWEEN ? AND ? AND (c.id IS NOT NULL OR m.id IS NOT NULL) GROUP BY d.item_id,c.name,m.title ORDER BY n DESC LIMIT 8",[$kind,...$range])->fetchAll();
    }
    $recent=[];
    foreach(['users'=>"SELECT name,created_at FROM users WHERE created_at BETWEEN ? AND ? ORDER BY created_at DESC",
        'payments'=>"SELECT method,status,amount,currency,created_at FROM payments WHERE mode='live' AND created_at BETWEEN ? AND ? ORDER BY created_at DESC",
        'activity'=>"SELECT action,target,created_at FROM admin_logs WHERE created_at BETWEEN ? AND ? ORDER BY id DESC",
        'security'=>"SELECT action,target,created_at FROM admin_logs WHERE action IN ('mfa','revoke','suspend','delete') AND created_at BETWEEN ? AND ? ORDER BY id DESC"] as $key=>$query)
        $recent[$key]=sql($db,$query.' LIMIT 6',$range)->fetchAll();
    $latest=[
        'user'=>lookup($db,"SELECT name,created_at FROM users u LEFT JOIN profiles p ON p.user_id=u.id WHERE COALESCE(p.state,'active')<>'deleted' ORDER BY u.created_at DESC,u.id DESC LIMIT 1",[]),
        'download'=>lookup($db,"SELECT COALESCE(m.title,t.name,c.name,d.item_id) name,d.requested_at FROM downloads d
            LEFT JOIN mobile_catalog m ON CONCAT('mobile:',m.id)=d.item_id
            LEFT JOIN templates t ON t.id=d.item_id LEFT JOIN components c ON c.id=d.item_id ORDER BY d.id DESC LIMIT 1",[]),
        'payment'=>lookup($db,"SELECT amount,currency,status,created_at FROM payments WHERE mode='live' ORDER BY created_at DESC LIMIT 1",[])
    ];
    $health=mlHealth();
    $notifications=sql($db,'SELECT message,seen,created_at FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 20',[$_SESSION['uid']])->fetchAll();
    $testing=getenv('APP_ENV')==='testing';
    return compact('previous','latest','testing','from','to','totals','series','ml','categories','methods','ranks','recent','health','notifications');
}
