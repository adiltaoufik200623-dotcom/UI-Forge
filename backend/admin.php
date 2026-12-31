<?php
declare(strict_types=1);
require_once __DIR__.'/integrations.php';
function adminStats(PDO $db,array $config):array {
    $start=field($_GET,'from',10,false)?:gmdate('Y-m-d',time()-29*86400);
    $end=field($_GET,'to',10,false)?:gmdate('Y-m-d');
    foreach([$start,$end] as $d)if(!preg_match('/^\d{4}-\d\d-\d\d$/D',$d)||!strtotime($d))fail(422,'Check dates.');
    if($end<$start || strtotime($end)-strtotime($start)>366*86400)fail(422,'Select up to one year.');
    $mode=$config['paypal']['mode']??'sandbox';
    $stats=lookup($db,"SELECT COUNT(*) users,COUNT(IF(created_at>=NOW()-INTERVAL 7 DAY,1,NULL)) new_users,
        (SELECT COUNT(DISTINCT user_id) FROM sessions WHERE last_seen>NOW()-INTERVAL 7 DAY) recent,
        (SELECT COUNT(*) FROM templates) templates,(SELECT COUNT(*) FROM components) components,
        (SELECT COUNT(*) FROM downloads) downloads,(SELECT COUNT(*) FROM contact_messages WHERE state='unread') unread,
        (SELECT COUNT(DISTINCT s.user_id) FROM subscriptions s JOIN payments p ON s.payment_id=p.id WHERE s.expires_at>NOW() AND s.status='active' AND p.status='paid' AND p.mode=?) subscribers,
        (SELECT COUNT(DISTINCT user_id) FROM payments WHERE status='paid' AND mode=?) buyers FROM users u LEFT JOIN profiles pr ON u.id=pr.user_id WHERE COALESCE(pr.state,'active')<>'deleted'",[$mode,$mode]);
    $payments=lookup($db,"SELECT COUNT(*) transactions,COUNT(IF(status='paid',1,NULL)) successful,COUNT(IF(status='refunded',1,NULL)) refunded,
       COUNT(IF(status IN ('declined','failed'),1,NULL)) failed,
       COALESCE(SUM(IF(status='paid' AND paid_at>=CURDATE(),amount,0)),0) today,
       COALESCE(SUM(IF(status='paid' AND paid_at>=DATE_FORMAT(NOW(),'%Y-%m-01'),amount,0)),0) month,
       COALESCE(SUM(IF(status='paid' AND YEAR(paid_at)=YEAR(NOW()),amount,0)),0) year
       FROM payments WHERE mode=? AND currency='EUR'",[$mode]);
    $payments+=lookup($db,"SELECT COALESCE(SUM(amount),0) period_revenue, COUNT(*) period_sales FROM payments WHERE mode=? AND currency='EUR' AND status='paid' AND paid_at>=? AND paid_at<DATE_ADD(?,INTERVAL 1 DAY)",[$mode,$start,$end]);
    $series=sql($db,"SELECT DATE(created_at) day,COUNT(*) n FROM users WHERE created_at>=? AND created_at<DATE_ADD(?, INTERVAL 1 DAY) GROUP BY day ORDER BY day",[$start,$end])->fetchAll();
    $popular=$db->query("SELECT item_id,COUNT(*) n FROM downloads GROUP BY item_id ORDER BY n DESC LIMIT 6")->fetchAll();
    $stats['free']=$stats['users']-$stats['subscribers'];
    $stats['conversion']=$stats['users']?round(100*$stats['buyers']/$stats['users'],2):0;
    return compact('stats','payments','series','popular','mode','start','end');
}
require_once __DIR__.'/workspace.php';
function adminRead(PDO $db,array $config):never {
    if(!adminAccess($db,$config))fail(403,'Owner verification required.');
    limitAttempts($db,'console:'.$_SESSION['uid'],600);
    $page=field($_GET,'page',30);
    $mode=$config['paypal']['mode']??'sandbox';
    if(in_array($page,DESK_TYPES,true))deskRead($db,$page);
    if($page==='agent'){
        $report=lookup($db,"SELECT SUM(u.total) messages,
          SUM(u.used>=COALESCE(CAST(l.content AS UNSIGNED),3) AND NOT u.pro) exhausted,
          SUM(u.pro) active,SUM(u.first_free IS NOT NULL) cohort,
          SUM(u.first_free IS NOT NULL AND u.paid_since>u.first_free) converted
          FROM (SELECT p.user_id,COUNT(a.id) total, SUM(IF(a.access_tier='free',1,0)) used,
          MIN(IF(a.access_tier='free',a.created_at,NULL)) first_free,
          IF(p.gift_until>NOW() OR b.ends>NOW(),1,0) pro,b.paid_since
          FROM profiles p LEFT JOIN ai_usage a ON a.user_id=p.user_id AND a.status='done'
          LEFT JOIN (SELECT s.user_id,MAX(s.expires_at) ends,MAX(s.starts_at) paid_since FROM subscriptions s JOIN payments t ON t.id=s.payment_id AND t.user_id=s.user_id WHERE t.status='paid' AND t.mode=? AND s.status='active' AND s.starts_at<=NOW() AND s.expires_at>NOW() GROUP BY s.user_id)b ON b.user_id=p.user_id
          WHERE p.state='active' AND p.user_id<>? GROUP BY p.user_id,p.gift_until,b.ends,b.paid_since) u LEFT JOIN settings l ON l.code=CONCAT('agent_limit:',u.user_id)",[$config['paypal']['mode']??'sandbox',ownerId($db)?:0]);
        $report['messages']=$db->query("SELECT COUNT(*) FROM ai_usage WHERE status='done'")->fetchColumn();
        reply($report);
    }
    if($page==='integrations')reply(['services'=>integrationStatus($db,$config)]);
    if($page==='billing')reply(['mode'=>$mode]);
    if($page==='overview')reply(adminStats($db,$config));
    if($page==='settings')reply(['settings'=>siteSettings($db),'amount'=>planPrice($db)]);
    if($page==='detail'){
        $id=filter_input(INPUT_GET,'id',FILTER_VALIDATE_INT)?:0;
        reply(['mode'=>$mode,
        'providers'=>sql($db,'SELECT provider,linked_at FROM oauth_accounts WHERE user_id=?',[$id])->fetchAll(),
        'subscriptions'=>sql($db,'SELECT starts_at,expires_at,s.status,p.mode FROM subscriptions s JOIN payments p ON p.id=s.payment_id WHERE s.user_id=? AND p.mode=? ORDER BY starts_at DESC LIMIT 100',[$id,$mode])->fetchAll(),
        'favorites'=>sql($db,"SELECT 'web' platform,item_id FROM favorites WHERE user_id=? UNION ALL SELECT 'mobile',item FROM mobile_library WHERE folder='Favorites' AND user_id=? LIMIT 100",[$id,$id])->fetchAll(),
        'payments'=>sql($db,'SELECT amount,currency,status,created_at FROM payments WHERE user_id=? AND mode=? ORDER BY created_at DESC LIMIT 100',[$id,$mode])->fetchAll(),
        'downloads'=>sql($db,'SELECT item_id,requested_at FROM downloads WHERE user_id=? ORDER BY id DESC LIMIT 100',[$id])->fetchAll()]);
    }
    if($page==='versions')reply(['rows'=>sql($db,'SELECT revision,data,created_at FROM resource_files WHERE item_id=? ORDER BY revision DESC LIMIT 20',[field($_GET,'id',96)])->fetchAll()]);
    $queries=[
        'favorites'=>"SELECT item_id,COUNT(*) n FROM (SELECT item_id FROM favorites UNION ALL SELECT CONCAT('mobile:',item) FROM mobile_library WHERE folder='Favorites') f GROUP BY item_id",
        'downloads'=>"SELECT item_id,COUNT(*) n,MAX(requested_at) latest FROM downloads GROUP BY item_id",
        'users'=>"SELECT u.id,u.name,u.email,u.provider,u.created_at,p.verified_at,EXISTS(SELECT 1 FROM roles r WHERE r.role_name='owner' AND r.user_id=u.id) is_owner,
           (SELECT GROUP_CONCAT(o.provider ORDER BY o.provider) FROM oauth_accounts o WHERE o.user_id=u.id) linked,p.last_login,p.gift_until,COALESCE(p.state,'active') state,
           (SELECT MAX(expires_at) FROM subscriptions s JOIN payments pay ON pay.id=s.payment_id WHERE s.user_id=u.id AND s.status='active' AND pay.status='paid' AND pay.mode=". $db->quote($config['paypal']['mode']??'sandbox').") paid_until FROM users u LEFT JOIN profiles p ON u.id=p.user_id",
        'templates'=>"SELECT * FROM (".catalogSql().") t WHERE format<>'component'",
        'components'=>"SELECT * FROM (".catalogSql().") t WHERE format='component'",
        'categories'=>"SELECT name,COALESCE(position,0) position,COALESCE(archived,0) archived,(SELECT COUNT(*) FROM templates WHERE category=name0.name)+(SELECT COUNT(*) FROM components WHERE category=name0.name) resources FROM categories name0 LEFT JOIN category_options ON category=name0.name",
        'payments'=>'SELECT id,user_id,mode,amount,currency,status,method,order_ref,capture_ref,created_at FROM payments',
        'subscriptions'=>"SELECT payment_id,user_id,starts_at,expires_at,IF(status='active' AND expires_at<=NOW(),'expired',status) status,auto_renew FROM subscriptions",
        'events'=>'SELECT event_id,payment_id,kind,received_at FROM payment_events',
        'coupons'=>'SELECT * FROM coupons','messages'=>'SELECT * FROM contact_messages','logs'=>'SELECT * FROM admin_logs'
    ];
    $queries['payments'].=' WHERE mode='.$db->quote($mode);
    $queries['events'].=' WHERE payment_id IN (SELECT id FROM payments WHERE mode='.$db->quote($mode).')';
    $queries['subscriptions'].=' WHERE payment_id IN (SELECT id FROM payments WHERE mode='.$db->quote($mode).')';
    if(!isset($queries[$page]))fail(404,'Unknown section.');
    $search=field($_GET,'q',100,false);
    $cols=['favorites'=>'item_id','downloads'=>'item_id','users'=>'id,name,email,provider,state','templates'=>"id,name,category,status,IF(premium=1,'premium','free')",'components'=>"id,name,category,status,IF(premium=1,'premium','free')",'categories'=>'name','payments'=>'user_id,status,order_ref,mode','subscriptions'=>'user_id,status','events'=>'event_id,kind','coupons'=>'code,kind','messages'=>'name,email,state,body','logs'=>'action,target'][$page];
    $base=" FROM (".$queries[$page].") rows_ WHERE CONCAT_WS(' ',$cols) LIKE ?";
    $args=['%'.$search.'%'];
    if($page==='users'){
        $status=field($_GET,'state',18,false);$tier=field($_GET,'tier',12,false);
        if($status!==''){$base.=' AND state=?';$args[]=$status;}
        if($tier==='members'){
            $base.=" AND state='active' AND (gift_until>NOW() OR EXISTS(SELECT 1 FROM subscriptions s JOIN payments t ON t.id=s.payment_id WHERE s.user_id=rows_.id AND s.status='active' AND s.starts_at<=NOW() AND s.expires_at>NOW() AND t.mode='live' AND t.status='paid'))";
        }
        if(in_array($tier,['free','premium'],true)){
            $base.=' AND (COALESCE(paid_until>NOW(),0) OR COALESCE(gift_until>NOW(),0))=?';
            $args[]=(int)($tier==='premium');
        }
    }
    if($page==='templates'&&in_array($_GET['format']??'',['2d','3d'],true)){$base.=' AND format=?';$args[]=$_GET['format'];}
    $total=sql($db,'SELECT COUNT(*)'.$base,$args)->fetchColumn();
    $offset=max(0,(int)($_GET['offset']??0));
    $order=match($page){'downloads'=>'latest','users'=>'created_at','payments'=>'created_at','events'=>'received_at','subscriptions'=>'starts_at','categories'=>'position','logs'=>'id',default=>'1'};
    $csv=in_array($page,['payments','users','subscriptions'],true) && isset($_GET['csv']);
    $rows=sql($db,'SELECT *'.$base." ORDER BY $order DESC ".($csv?'':"LIMIT 15 OFFSET $offset"),$args);
    if($csv){
        header('Content-Type: text/csv; charset=utf-8');header('Content-Disposition: attachment; filename='.$page.'.csv');
        sql($db,"INSERT INTO admin_logs(actor,action,target) VALUES(?,'csv_export',?)",[$_SESSION['uid'],$page]);
        $out=fopen('php://output','w');$first=true;
        foreach($rows as $row){
            if($first)fputcsv($out,array_keys($row),',','"','');
            $first=false;fputcsv($out,array_map(fn($v)=>preg_match('/^\s*[=+@-]/',(string)$v)?"'".$v:$v,$row),',','"','');
        }exit;
    }
    reply(['rows'=>$rows->fetchAll(),'total'=>$total,'mode'=>$mode]);
}
function adminWrite(PDO $db,array $config,array $a):never {
    if(!adminAccess($db,$config))fail(403,'Owner verification required.');
    $action=field($a,'action',30);$target=field($a,'id',96,false);$warning=null;
    if(in_array($action,['agent-limit','desk','delete','suspend','gift','settings','resource','coupon','revoke','remove-gift','category','reply'],true) && !adminWriteSensitiveOk($db,$config))fail(403,'Verify a fresh authenticator code in My account.');
    if($action==='desk')deskWrite($db,$a);
    if($action==='probe')reply(['result'=>checkIntegration($db,$config,field($a,'service',20))]);
    switch($action){
        case 'agent-limit':
            if(!ctype_digit($target)||isAdminUser($db,$config,(int)$target)||!lookup($db,"SELECT user_id FROM profiles WHERE user_id=? AND state='active'",[$target]))fail(403,'Invalid account.');
            $limit=filter_var($a['limit']??null,FILTER_VALIDATE_INT);
            if($limit===false||$limit<0||$limit>10000)fail(422,'Invalid message allowance.');
            sql($db,'INSERT INTO settings(code,content) VALUES(?,?) ON DUPLICATE KEY UPDATE content=?',['agent_limit:'.(int)$target,(string)$limit,(string)$limit]);
            break;
        case 'delete':case 'suspend':case 'activate':case 'revoke':case 'gift':case 'remove-gift':
            $id=(int)$target;
            if(!$id||isAdminUser($db,$config,$id)||!lookup($db,"SELECT user_id FROM profiles WHERE user_id=? AND state<>'deleted'",[$id]))fail(403,'Protected or unknown account.');
            if($action==='delete'){
                if(($a['confirm']??'')!==$target)fail(422,'Confirm the account ID.');
                closeAccount($db,$id);
            }elseif($action==='revoke')revoke($db,$id);
            elseif(in_array($action,['gift','remove-gift'],true)){
                $days=(int)($a['days']??0);
                if($action==='gift'&&($days<1||$days>3650))fail(422,'Choose 1 to 3650 days.');
                sql($db,'UPDATE profiles SET gift_until=? WHERE user_id=?',[$action==='gift'?gmdate('Y-m-d H:i:s',time()+86400*$days):null,$id]);
                notice($db,$id,$action==='gift'?"Premium access granted for $days days.":'Complimentary access removed.');
            }else{
                sql($db,'UPDATE profiles SET state=? WHERE user_id=?',[$action==='activate'?'active':'suspended',$id]);
                if($action==='suspend')revoke($db,$id);
            }break;
        case 'resource':[$target,$warning]=resourceSave($db,$a);break;
        case 'category':
            $name=field($a,'name',100);
            try{
                if(!$target)sql($db,'INSERT INTO categories(name) VALUES(?)',[$name]);
                elseif($name!==$target)sql($db,'UPDATE categories SET name=? WHERE name=?',[$name,$target]);
            }catch(PDOException $e){
                if($e->getCode()==='23000')fail(409,'Category already exists.');
                throw $e;
            }
            $pos=(int)($a['position']??0);$arch=(int)!empty($a['archived']);
            sql($db,'INSERT INTO category_options VALUES(?,?,?) ON DUPLICATE KEY UPDATE position=?,archived=?',[$name,$pos,$arch,$pos,$arch]);$target=$name;break;
        case 'coupon':
            $target=strtoupper(field($a,'code',32));
            if(!preg_match('/^[A-Z0-9_-]+$/D',$target)||!in_array($a['kind']??'',['fixed','percent'],true)||!is_numeric($a['amount']??null)||!is_numeric($a['max_uses']??null)||!is_numeric($a['per_user']??null))fail(422,'Invalid discount.');
            $amount=(float)$a['amount'];$maxUses=(int)$a['max_uses'];$perUser=(int)$a['per_user'];
            if($amount<=0||$amount>=($a['kind']==='percent'?100:planPrice($db)))fail(422,'Invalid discount.');
            foreach(['starts_at','ends_at'] as $k){
                $date=field($a,$k,19);
                if(!preg_match('/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?$/D',$date)||!strtotime($date))fail(422,'Invalid coupon dates.');
            }
            if(strtotime($a['starts_at'])>=strtotime($a['ends_at']) || $perUser<1 || $maxUses<$perUser)fail(422,'Check coupon dates and limits.');
            $values=[$a['kind'],$amount,$a['starts_at'],$a['ends_at'],$maxUses,$perUser,(int)!empty($a['enabled'])];
            sql($db,'INSERT INTO coupons VALUES(?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE kind=?,amount=?,starts_at=?,ends_at=?,max_uses=?,per_user=?,enabled=?',[$target,...$values,...$values]);break;
        case 'settings':
            $data=[];
            foreach(['name','description','contact','social','logo','featured'] as $k)$data[$k]=field($a,$k,250,false);
            foreach(['social','logo'] as $k)if($data[$k]&&!preg_match('~^https://[^\s]+$~D',$data[$k]))fail(422,'Use HTTPS links.');
            $data['maintenance']=!empty($a['maintenance']);
            $data['notifications']=!empty($a['notifications']);
            if(!is_numeric($a['amount']??null))fail(422,'Invalid price.');
            $price=(int)$a['amount'];if($price<1||$price>99999)fail(422,'Invalid price.');
            $db->beginTransaction();
            sql($db,"UPDATE plans SET amount=? WHERE code='premium'",[$price]);
            $v=json_encode($data);
            sql($db,"INSERT INTO settings VALUES('public',?) ON DUPLICATE KEY UPDATE content=?",[$v,$v]);$db->commit();break;
        case 'reply':
            $msg=lookup($db,'SELECT email FROM contact_messages WHERE id=?',[$target]);
            if(!$msg||!mailUser($msg['email'],'UI Forge · Support',field($a,'body',2000)))fail(503,'Email delivery unavailable.');
            $a['state']='resolved';
            // fall through
        case 'message':
            if(!in_array($a['state'],['read','unread','resolved','archived'],true))fail(422,'Invalid state.');
            sql($db,'UPDATE contact_messages SET state=? WHERE id=?',[$a['state'],$target]);break;
        default:fail(404,'Unknown action.');
    }
    sql($db,'INSERT INTO admin_logs(actor,action,target) VALUES(?,?,?)',[$_SESSION['uid'],$action,$target]);
    reply(['ok'=>true,'id'=>$target]+($warning?['warning'=>$warning]:[]));
}
