<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/platform.php';
require __DIR__.'/store.php';
require __DIR__.'/catalogue.php';
require __DIR__.'/billing.php';
function fail(int $status,string $message):never {throw new RuntimeException('Order not confirmed',$status);}
umask(0077);
$config=settings();
$db=database($config);
if(!mysqlMode($db))exit(1);
$lock=fopen($config['data'].'/scheduled.lock','c');
if(!flock($lock,LOCK_EX|LOCK_NB))exit(0);
$db->exec('DELETE FROM account_tokens WHERE expires_at<=UTC_TIMESTAMP()');
$db->exec('DELETE FROM sessions WHERE expires_at<NOW() AND COALESCE(remember_until,expires_at)<NOW()');
$db->exec('DELETE FROM auth_limits WHERE expires<UNIX_TIMESTAMP()');
$enabled=siteSettings($db)['notifications']??true;
foreach(sql($db,"SELECT s.* FROM subscriptions s JOIN payments p ON p.id=s.payment_id WHERE s.status='active' AND p.mode=? AND s.expires_at<=NOW()+INTERVAL 3 DAY",[$config['paypal']['mode']??'sandbox'])->fetchAll() as $row){
    $expired=strtotime($row['expires_at'].' UTC')<=time();
    if($enabled)notice($db,(int)$row['user_id'],$expired?'Premium access ended. Renew from your account.':'Premium ends on '.$row['expires_at'].' UTC.',($expired?'expired-':'reminder-').$row['payment_id']);
    if($expired)sql($db,"UPDATE subscriptions SET status='expired',auto_renew=0 WHERE payment_id=? AND status='active'",[$row['payment_id']]);
}
// Only read provider state. Never start or capture a charge from cron.
if(getenv('APP_ENV')!=='testing' && quotePlan($config)){
    $p=$config['paypal'];
    $orders=sql($db,"SELECT * FROM payments WHERE mode=? AND status='capturing' AND order_ref IS NOT NULL AND created_at<NOW()-INTERVAL 2 MINUTE ORDER BY created_at DESC LIMIT 20",[$p['mode']]);
    foreach($orders->fetchAll() as $row){
        try{
            $order=$row['order_ref'];
            $info=paypalApi($p,'/v2/checkout/orders/'.rawurlencode($order));
            if(($info['id']??null)===$order && ($info['status']??null)==='VOIDED' && empty($info['purchase_units'][0]['payments']['captures'])){
                sql($db,"UPDATE payments SET status='cancelled' WHERE id=? AND status='capturing'",[$row['id']]);
                continue;
            }
            applyOrder($db,$p,$order,'sync-'.$row['id'],'sync',$row,$info);
        }catch(Throwable){
            if($db->inTransaction())$db->rollBack();
            error_log('UI Forge: unconfirmed capture requires review');
        }
    }
}
echo "Maintenance OK\n";
