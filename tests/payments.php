<?php
// Local provider response fixture. Never reachable via HTTP.
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
require 'backend/billing.php';
$config=settings();$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
function check(bool $valid):void {if(!$valid)throw new RuntimeException('Unexpected payment state');}
function fail(int $status,string $message):never{throw new DomainException($message,$status);}
$id=bin2hex(random_bytes(16));$order=strtoupper($id);
$uid=createUser($db,'Payment QA',$id.'@example.invalid','email',null,password_hash(bin2hex(random_bytes(32)),PASSWORD_DEFAULT));
$_SESSION=['uid'=>$uid];
sql($db,"INSERT INTO profiles(user_id) VALUES(?)",[$uid]);
sql($db,"INSERT INTO payments(id,user_id,plan,mode,method,amount,currency,merchant,order_ref) VALUES(?,?,'premium','sandbox','paypal',18,'EUR','TEST',?)",[$id,$uid,$order]);
$row=lookup($db,'SELECT * FROM payments WHERE id=?',[$id]);
$run=function($status,$amount,$event)use($db,$id,$order,$row){
    $cap=['id'=>'CAP'.$id,'status'=>$status,'amount'=>['currency_code'=>'EUR','value'=>$amount]];
    $unit=['custom_id'=>$id,'payee'=>['merchant_id'=>'TEST'],'payments'=>['captures'=>[$cap]]];
    applyOrder($db,['merchant_id'=>'TEST'],$order,$event.$id,'capture',$row,['id'=>$order,'status'=>'COMPLETED','purchase_units'=>[$unit]]);
};
try{$run('COMPLETED','1.00','invalid');check(false);}catch(DomainException $e){check($e->getCode()===409);}
check(!entitlement($db,$config));
$run('COMPLETED','18.00','paid');$run('COMPLETED','18.00','paid');
check((bool)entitlement($db,$config));
check(!entitlement($db,['paypal'=>['mode'=>'live']]));
foreach(['subscriptions','invoices','payment_events'] as $t)check((int)sql($db,"SELECT COUNT(*) FROM $t WHERE payment_id=?",[$id])->fetchColumn()===1);
sql($db,'UPDATE subscriptions SET expires_at=NOW()-INTERVAL 1 SECOND WHERE payment_id=?',[$id]);check(!entitlement($db,$config));
sql($db,'UPDATE subscriptions SET expires_at=NOW()+INTERVAL 1 DAY WHERE payment_id=?',[$id]);
$run('REFUNDED','18.00','refund');$run('COMPLETED','18.00','late');check(!entitlement($db,$config));
echo "OK · simulated provider response, amount, idempotency, isolation, expiry, refund and late capture\n";
$run('DECLINED','18.00','denied');check(!entitlement($db,$config));
$quote=quotePlan(['paypal'=>['mode'=>'sandbox','client_id'=>'fixture','secret'=>'fixture','merchant_id'=>'test','webhook_id'=>'test','mad_per_eur'=>'11.00']],16000);
check($quote['amount']==='14.55'&&!isset($quote['secret']));
$declined=bin2hex(random_bytes(16));
sql($db,"INSERT INTO payments(id,user_id,plan,mode,method,amount,currency,merchant,order_ref,status) VALUES(?,?,'premium','sandbox','card',18,'EUR','TEST',?,'capturing')",[$declined,$uid,strtoupper($declined)]);
$payment=lookup($db,'SELECT * FROM payments WHERE id=?',[$declined]);
$cap=['id'=>'CAP'.$declined,'status'=>'DECLINED','amount'=>['currency_code'=>'EUR','value'=>'18.00']];
$unit=['custom_id'=>$declined,'payee'=>['merchant_id'=>'TEST'],'payments'=>['captures'=>[$cap]]];
$apply=function($unit)use($db,$declined,$payment){
    applyOrder($db,['merchant_id'=>'TEST'],strtoupper($declined),'declined-'.$declined,'PAYMENT.CAPTURE.DECLINED',$payment,['id'=>strtoupper($declined),'status'=>'COMPLETED','purchase_units'=>[$unit]]);
};
foreach(['merchant','currency','reference'] as $field){
    $wrong=$unit;
    if($field==='merchant')$wrong['payee']['merchant_id']='OTHER';
    if($field==='currency')$wrong['payments']['captures'][0]['amount']['currency_code']='USD';
    if($field==='reference')$wrong['custom_id']='other';
    try{$apply($wrong);check(false);}catch(DomainException $e){check($e->getCode()===409);}
}
$apply($unit);$apply($unit);
check(lookup($db,'SELECT status FROM payments WHERE id=?',[$declined])['status']==='declined'&&!entitlement($db,$config));
echo "OK · simulated refusal, merchant, currency, order reference and EUR quote\n";

function reply(array $body,int $status=200):never {throw new TestReply($body,$status);}
final class TestReply extends RuntimeException {
    public function __construct(public array $body,int $status){parent::__construct('Test response',$status);}
}
$config['paypal']=['mode'=>'sandbox','client_id'=>'fixture','secret'=>'fixture','merchant_id'=>'TEST','mad_per_eur'=>10];
check(quotePlan($config)['amount']==='20.00');
$pending=bin2hex(random_bytes(16));
sql($db,"INSERT INTO payments(id,user_id,plan,mode,method,amount,currency,merchant,order_ref) VALUES(?,?,'premium','sandbox','paypal',20,'EUR','TEST',?)",[$pending,$uid,strtoupper($pending)]);
try{billing($db,$config,'order',['method'=>'paypal','amount'=>'20.00']);check(false);}
catch(DomainException $e){check($e->getCode()===409);if($db->inTransaction())$db->rollBack();}
try{billing($db,$config,'cancel',['order'=>strtoupper($pending)]);check(false);}
catch(TestReply $r){check($r->body===['cancelled'=>true]);}
try{billing($db,$config,'capture',['order'=>strtoupper($pending)]);check(false);}
catch(DomainException $e){check($e->getCode()===409);}
check(!entitlement($db,$config));
echo "OK · repeat order refused while pending, cancellation and closed capture on test MySQL\n";
