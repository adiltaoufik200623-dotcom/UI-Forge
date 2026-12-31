<?php
// Simulates a merchant response for the isolated browser test.
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
require 'backend/billing.php';
$config=settings();
$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
[$script,$email,$item]=$argv;
if(!preg_match('/^qa-[a-f0-9-]{36}@example\.invalid$/D',$email))exit(1);
$uid=(int)sql($db,'SELECT id FROM users WHERE email=?',[$email])->fetchColumn();
$_SESSION=['uid'=>$uid];
if(!$uid || entitlement($db,$config) || isAdminUser($db,$config,$uid))exit(1);
$id=bin2hex(random_bytes(16));
$order=strtoupper($id);
$amount='20.00';
sql($db,"INSERT INTO payments(id,user_id,plan,mode,method,amount,currency,merchant,order_ref,item_id) VALUES(?,?,'premium','sandbox','paypal',?,'EUR','QA',?,?)",[$id,$uid,$amount,$order,$item]);
$row=lookup($db,'SELECT * FROM payments WHERE id=?',[$id]);
$capture=['id'=>'CAP'.$order,'status'=>'COMPLETED','amount'=>['currency_code'=>'EUR','value'=>$amount]];
$unit=['custom_id'=>$id,'payee'=>['merchant_id'=>'QA'],'payments'=>['captures'=>[$capture]]];
foreach(['capture','notification','notification'] as $event){
    applyOrder($db,['merchant_id'=>'QA'],$order,$event.$id,$event,$row,['id'=>$order,'status'=>'COMPLETED','purchase_units'=>[$unit]]);
}
$proof=lookup($db,'SELECT COUNT(*) receipts,MIN(TIMESTAMPDIFF(SECOND,s.starts_at,s.expires_at)) seconds FROM subscriptions s JOIN invoices i ON i.payment_id=s.payment_id WHERE s.user_id=?',[$uid]);
if((int)$proof['receipts']!==1 || (int)$proof['seconds']!==30*86400 || (int)sql($db,'SELECT COUNT(*) FROM payments WHERE user_id=?',[$uid])->fetchColumn()!==1)exit(1);
