<?php
declare(strict_types=1);

// Owner-only editorial records. Proposed team permissions never change login roles.
const DESK_TYPES=['teams','academy','help','partners','blog','cases','rules'];
function deskRead(PDO $db,string $type):never {
    $prefix='desk:'.$type.':';
    $offset=max(0,min(1000000,(int)($_GET['offset']??0)));
    $rows=sql($db,"SELECT code,content FROM settings WHERE code LIKE ? ORDER BY content->>'$.updated' DESC,code LIMIT 21 OFFSET $offset",[$prefix.'%'])->fetchAll();
    $more=count($rows)>20;
    $rows=array_map(fn($r)=>['id'=>$r['code']]+json_decode($r['content'],true),array_slice($rows,0,20));
    $queue=[];
    if($type==='rules'){
        foreach(sql($db,"SELECT content FROM settings WHERE code LIKE 'desk:rules:%' AND content->>'$.state'='active'") as $r){
            $rule=json_decode($r['content'],true);
            $queue[$rule['kind']]=match($rule['kind']){
                'expiration'=>lookup($db,"SELECT COUNT(*) n FROM subscriptions s JOIN payments p ON p.id=s.payment_id WHERE p.mode='live' AND s.status='active' AND s.expires_at BETWEEN NOW() AND DATE_ADD(NOW(),INTERVAL ? DAY)",[$rule['days']])['n'],
                'support'=>lookup($db,"SELECT COUNT(*) n FROM contact_messages WHERE state='unread'",[])['n'],
                'publication'=>lookup($db,"SELECT COUNT(*) n FROM (".catalogSql().") a WHERE status='draft' AND archived=0",[])['n']
            };
        }
    }
    reply(compact('rows','more','queue'));
}
function deskWrite(PDO $db,array $a):never {
    $type=field($a,'section',20);
    if(!in_array($type,DESK_TYPES,true))fail(422,'Invalid section.');
    $id=field($a,'id',50,false);
    if($id!==''&&!preg_match('/^desk:'.$type.':[a-f0-9]{20}$/D',$id))fail(422,'Invalid record.');
    $row=['title'=>field($a,'title',140),'text'=>field($a,'text',4000,false),'state'=>field($a,'state',10),'updated'=>gmdate('c')];
    if(!in_array($row['state'],['draft','active','archived'],true))fail(422,'Invalid state.');
    if($type==='teams'){
        $row['email']=field($a,'email',190);
        $row['kind']=field($a,'kind',20);
        if(!filter_var($row['email'],FILTER_VALIDATE_EMAIL)||!in_array($row['kind'],['reader','editor','support'],true))fail(422,'Invalid invitation.');
    }
    if($type==='rules'){
        $row['kind']=field($a,'kind',20);
        $row['days']=filter_var($a['days']??7,FILTER_VALIDATE_INT);
        if(!in_array($row['kind'],['publication','support','expiration'],true)||$row['days']<1||$row['days']>90)fail(422,'Invalid review rule.');
    }
    $json=json_encode($row,JSON_THROW_ON_ERROR);
    $db->beginTransaction();
    if(!$id){
        $id="desk:$type:".bin2hex(random_bytes(10));
        sql($db,'INSERT INTO settings(code,content) VALUES(?,?)',[$id,$json]);
    }else{
        if(!lookup($db,'SELECT code FROM settings WHERE code=? FOR UPDATE',[$id])){$db->rollBack();fail(404,'Record unavailable.');}
        sql($db,'UPDATE settings SET content=? WHERE code=?',[$json,$id]);
    }
    sql($db,"INSERT INTO admin_logs(actor,action,target) VALUES(?,'settings',?)",[$_SESSION['uid'],$id]);
    $db->commit();reply(['ok'=>true,'id'=>$id]);
}
