<?php
declare(strict_types=1);

function entitlement(PDO $db,array $config): ?array {
    if (empty($_SESSION['uid']) || $db->getAttribute(PDO::ATTR_DRIVER_NAME)!=='mysql') return null;
    if(adminAccess($db,$config)){
        $expires=time()+3600;
        $src=ownerId($db)===(int)$_SESSION['uid']?'owner':'admin';
        return ['expires_at'=>gmdate('Y-m-d H:i:s',$expires),'auto_renew'=>0,'source'=>$src];
    }
    $gift=lookup($db,"SELECT gift_until AS expires_at,0 AS auto_renew,'gift' AS source FROM profiles WHERE user_id=? AND gift_until>NOW()",[$_SESSION['uid']]);
    if($gift)return $gift;
    return lookup($db,"SELECT s.expires_at,s.auto_renew FROM subscriptions s JOIN payments p ON p.id=s.payment_id
        WHERE s.user_id=? AND p.user_id=s.user_id AND p.mode=? AND s.status='active' AND p.status='paid'
        AND s.starts_at<=UTC_TIMESTAMP() AND s.expires_at>UTC_TIMESTAMP() ORDER BY s.expires_at DESC LIMIT 1",
        [$_SESSION['uid'],$config['paypal']['mode'] ?? 'sandbox']);
}
function quotePlan(array $cfg,int $cents=20000): ?array {
    $p=$cfg['paypal']??[];
    foreach(['mode','secret','client_id','merchant_id','mad_per_eur'] as $field) if(empty($p[$field])) return null;
    if (!in_array($p['mode'],['sandbox','live'],true) || ($p['mode']==='live' && (empty($p['webhook_id']) || !str_starts_with($cfg['url'],'https://')))) return null;
    $rate=(float)$p['mad_per_eur'];
    if ($rate<1 || $rate>100) return null;
    return ['amount'=>number_format($cents/100/$rate,2,'.',''),'rate'=>$rate,'mode'=>$p['mode']];
}
function accountDetails(PDO $db,array $cfg): array {
    if ($db->getAttribute(PDO::ATTR_DRIVER_NAME)!=='mysql') return [];
    $uid=$_SESSION['uid'];
    $data=['subscription'=>entitlement($db,$cfg),'quote'=>quotePlan($cfg,planPrice($db)*100)];
    foreach ([
        'links'=>'SELECT provider,avatar FROM oauth_accounts WHERE user_id=?',
        'payments'=>'SELECT p.amount,p.currency,p.mode,p.method,p.status,p.created_at,i.id receipt FROM payments p LEFT JOIN invoices i ON i.payment_id=p.id WHERE p.user_id=? AND p.mode=? ORDER BY p.created_at DESC LIMIT 50',
        'downloads'=>'SELECT item_id,requested_at FROM downloads WHERE user_id=? ORDER BY id DESC LIMIT 50'
    ] as $key=>$sql) {
        $stmt=$db->prepare($sql);$stmt->execute($key==='payments'?[$uid,$cfg['paypal']['mode']??'sandbox']:[$uid]);$data[$key]=$stmt->fetchAll();
    }
    return $data;
}
function paypalApi(array $p,string $path,?array $payload=null,string $requestId=''): array {
    $base=$p['mode']==='live'?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';
    $call=function($endpoint,$headers,$body) use($base) {
        $ch=curl_init($base.$endpoint);
        curl_setopt_array($ch,[CURLOPT_HTTPHEADER=>$headers,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>18,CURLOPT_CONNECTTIMEOUT=>6,CURLOPT_FOLLOWLOCATION=>false,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2]);
        if($body!==null) curl_setopt($ch,CURLOPT_POSTFIELDS,$body);
        $response=curl_exec($ch);
        $status=curl_getinfo($ch,CURLINFO_RESPONSE_CODE);
        if($status<200 || $status>=300) throw new RuntimeException('Provider unavailable',$status);
        return json_decode($response,true,64,JSON_THROW_ON_ERROR);
    };
    $token=$call('/v1/oauth2/token',['Authorization: Basic '.base64_encode($p['client_id'].':'.$p['secret'])],'grant_type=client_credentials');
    $headers=['Authorization: Bearer '.$token['access_token'],'Content-Type: application/json'];
    if($requestId) $headers[]='PayPal-Request-Id: '.$requestId;
    return $call($path,$headers,$payload===null?null:json_encode($payload ?: (object)[],JSON_THROW_ON_ERROR));
}
function reconcile(PDO $db,array $p,string $order,string $event,string $kind): void {
    if(!preg_match('/^[A-Z0-9]+$/D',$order)) fail(404,'Unknown order.');
    $row=lookup($db,'SELECT * FROM payments WHERE order_ref=? AND mode=?',[$order,$p['mode']]);
    if(!$row) fail(404,'Unknown order.');
    $info=paypalApi($p,'/v2/checkout/orders/'.rawurlencode($order));
    applyOrder($db,$p,$order,$event,$kind,$row,$info);
}
function applyOrder(PDO $db,array $p,string $order,string $event,string $kind,array $row,array $info): void {
    $unit=$info['purchase_units'][0]??[];
    $captures=$unit['payments']['captures']??[];
    $cap=$captures[0]??[];
    if(($info['id']??'')!==$order || count($info['purchase_units']??[])!==1 || count($captures)!==1 ||
        ($unit['custom_id']??'')!==$row['id'] || ($unit['payee']['merchant_id']??'')!==$row['merchant'] ||
        $row['merchant']!==$p['merchant_id'] || !is_string($cap['id']??null) || $cap['id']==='' || !is_string($cap['status']??null) ||
        ($cap['amount']['currency_code']??'')!==$row['currency'] || ($cap['amount']['value']??'')!==$row['amount'])
        fail(409,'Payment could not be verified.');
    $denied=in_array($cap['status'],['DECLINED','FAILED','DENIED'],true);
    $refund=in_array($cap['status'],['REFUNDED','PARTIALLY_REFUNDED','REVERSED'],true)
        || in_array($kind,['PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED'],true);
    if(!$refund && !$denied && ($cap['status']!=='COMPLETED' || $info['status']!=='COMPLETED')) fail(409,'Payment is not completed.');
    $db->beginTransaction();
    $current=lookup($db,'SELECT status,capture_ref FROM payments WHERE id=? FOR UPDATE',[$row['id']]);
    if($current['capture_ref'] && $current['capture_ref']!==$cap['id']) throw new RuntimeException();
    if(!lookup($db,'SELECT event_id FROM payment_events WHERE event_id=?',[$event])){
        $db->prepare('INSERT INTO payment_events(event_id,payment_id,kind) VALUES(?,?,?)')->execute([$event,$row['id'],$kind]);
        if($denied&&!$refund){
            sql($db,"UPDATE payments SET status='declined' WHERE id=? AND status IN ('pending','capturing')",[$row['id']]);
        }elseif($refund){
            $db->prepare("UPDATE payments SET status='refunded',capture_ref=? WHERE id=?")->execute([$cap['id'],$row['id']]);
            $db->prepare("UPDATE subscriptions SET status='revoked' WHERE payment_id=?")->execute([$row['id']]);
        } elseif($current['status']!=='paid' && $current['status']!=='refunded'){
            $db->prepare("UPDATE payments SET status='paid',paid_at=UTC_TIMESTAMP(),capture_ref=? WHERE id=?")->execute([$cap['id'],$row['id']]);
            $db->prepare("INSERT INTO subscriptions(payment_id,user_id,starts_at,expires_at) VALUES(?,?,UTC_TIMESTAMP(),DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY))")->execute([$row['id'],$row['user_id']]);
            $db->prepare('INSERT INTO invoices(payment_id) VALUES(?)')->execute([$row['id']]);
        }
    }
    $db->commit();
    $final=lookup($db,'SELECT status FROM payments WHERE id=?',[$row['id']])['status'];
    $renewal=lookup($db,'SELECT 1 FROM subscriptions s JOIN payments p ON s.payment_id=p.id WHERE s.user_id=? AND p.mode=? AND p.id<>? AND p.status=\'paid\' LIMIT 1',[$row['user_id'],$row['mode'],$row['id']]);
    $messages=['paid'=>'Payment confirmed. Premium '.($renewal?'renewed':'activated').' for 30 days. Your receipt is available in My account.','refunded'=>'Payment reversed. Access has ended.','declined'=>'Payment declined. No new access was granted.'];
    if(isset($messages[$final]))notice($db,(int)$row['user_id'],$messages[$final],$final.'-'.$row['id']);
}
function webhook(PDO $db,array $cfg): never {
    if($_SERVER['REQUEST_METHOD']!=='POST' || empty($cfg['paypal']['webhook_id']) || !quotePlan($cfg)) fail(403,'Unavailable.');
    $p=$cfg['paypal'];
    $raw=file_get_contents('php://input',false,null,0,262145);
    if(strlen($raw)>262144)fail(413,'Event too large.');
    $body=json_decode($raw,true,48);
    if(!is_array($body) || !is_string($body['id']??null) || !preg_match('/^[A-Za-z0-9-]{1,128}$/D',$body['id'])) fail(400,'Invalid event.');
    $verify=['webhook_id'=>$p['webhook_id'],'webhook_event'=>$body];
    foreach(['auth_algo','cert_url','transmission_id','transmission_sig','transmission_time'] as $key){
        $verify[$key]=$_SERVER['HTTP_PAYPAL_'.strtoupper($key)]??'';
        if(!$verify[$key]) fail(403,'Signature required.');
    }
    $cert=parse_url($verify['cert_url']);
    if(($cert['scheme']??'')!=='https' || !preg_match('/(?:^|\.)paypal\.com$/i',$cert['host']??'')) fail(403,'Invalid signature.');
    if((paypalApi($p,'/v1/notifications/verify-webhook-signature',$verify)['verification_status']??'')!=='SUCCESS') fail(403,'Invalid signature.');
    $kind=$body['event_type']??'';$r=$body['resource']??[];
    if(!is_array($r))fail(400,'Invalid resource.');
    if(!in_array($kind,['PAYMENT.CAPTURE.COMPLETED','PAYMENT.CAPTURE.DECLINED','PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED'],true)) reply(['ignored'=>true]);
    $order=$r['supplementary_data']['related_ids']['order_id']??null;
    if(!is_string($order)||!preg_match('/^[A-Z0-9]+$/D',$order)){
        $capture=is_string($r['id']??null)?$r['id']:'';
        foreach(is_array($r['links']??null)?$r['links']:[] as $link){
            if(is_array($link)&&($link['rel']??'')==='up'&&is_string($link['href']??null)&&preg_match('~/captures/([A-Z0-9]+)$~',$link['href'],$m)) $capture=$m[1];
        }
        $order=preg_match('/^[A-Z0-9]+$/D',$capture)?(lookup($db,'SELECT order_ref FROM payments WHERE capture_ref=? AND mode=?',[$capture,$p['mode']])['order_ref']??null):null;
    }
    if(!$order) fail(409,'Retry later.');
    if(lookup($db,'SELECT 1 FROM payment_events e JOIN payments p ON e.payment_id=p.id WHERE e.event_id=? AND p.order_ref=? AND p.mode=?',[$body['id'],$order,$p['mode']]))reply(['received'=>true]);
    reconcile($db,$p,$order,$body['id'],$kind);
    reply(['received'=>true]);
}
function billing(PDO $db,array $cfg,string $action,array $input): never {
    $uid=$_SESSION['uid']??null;
    if(!$uid) fail(401,'Please sign in.');
    $active=entitlement($db,$cfg);
    if($action==='downloads'){
        $items=$input['items']??[];
        if(!is_array($items)||!$items||count($items)>150) fail(422,'Invalid selection.');
        limitAttempts($db,'downloads:'.$uid,100);
        $isAdmin=adminAccess($db,$cfg);
        foreach($items as $id){
            if(!is_string($id)) fail(422,'Invalid selection.');
            $item=itemRow($db,$id);
            if(!$item || (!$isAdmin && ($item['status']!=='published' || $item['archived'] || ($item['premium'] && !$active)))) fail(403,'Premium membership required.');
        }
        $stmt=$db->prepare('INSERT INTO downloads(user_id,item_id) VALUES(?,?)');
        foreach($items as $id) $stmt->execute([$uid,$id]);
        reply(['allowed'=>true]);
    }
    if($action==='cancel-renewal'){
        $changed=sql($db,'UPDATE subscriptions SET auto_renew=0 WHERE user_id=? AND auto_renew=1 AND payment_id IN (SELECT id FROM payments WHERE mode=?)',[$uid,$cfg['paypal']['mode']??'sandbox'])->rowCount();
        if($changed)notice($db,$uid,'Renewal cancelled. Your paid period is protected.');
        sendSession($db,$cfg);
    }
    $code=strtoupper(field($input,'coupon',32,false));
    if($action!=='quote'){
        if(!quotePlan($cfg)) fail(503,'Checkout is not configured yet.');
        limitAttempts($db,'checkout:'.$uid,20);
    }
    if ($action==='order') {
        $db->beginTransaction();
        lookup($db,'SELECT id FROM users WHERE id=? FOR UPDATE',[$uid]);
    }
    $basePrice=planPrice($db);
    $cents=discounted($db,$uid,$code,$action==='order',$basePrice,$cfg['paypal']['mode']??'sandbox');
    $quote=quotePlan($cfg,$cents);
    if($action==='quote')reply(['base'=>$basePrice,'discount'=>$basePrice-$cents/100,'mad'=>$cents/100,'quote'=>$quote,'coupon'=>$code]);
    if(!$quote) fail(503,'Checkout is not configured yet.');
    $p=$cfg['paypal'];
    if($action==='order'){
        if(entitlement($db,$cfg)) fail(409,'Your membership is already active.');
        $method=$input['method']??null;
        if(!in_array($method,['paypal','card'],true)||($input['amount']??null)!==$quote['amount']) fail(422,'Refresh the price.');
        if(lookup($db,"SELECT id FROM payments WHERE user_id=? AND mode=? AND (status='capturing' OR (status='pending' AND created_at>UTC_TIMESTAMP()-INTERVAL 30 MINUTE))",[$uid,$p['mode']])) fail(409,'An order is already in progress. Please wait.');
        $id=bin2hex(random_bytes(16));
        $item=$input['item']??'';
        if(!is_string($item)||!preg_match('/^[a-z0-9-]{0,96}$/D',$item)) fail(422,'Invalid item.');
        try{
            $db->prepare("INSERT INTO payments(id,user_id,plan,mode,method,amount,currency,merchant,item_id) VALUES(?,?,'premium',?,?,?,'EUR',?,?)")
                ->execute([$id,$uid,$p['mode'],'paypal',$quote['amount'],$p['merchant_id'],$item]);
            // Persist the exact discounted price in MAD before rounding the settlement to EUR.
            sql($db,"INSERT INTO settings(code,content) VALUES(?,JSON_OBJECT('centimes',CAST(? AS UNSIGNED)))",['mad:'.$id,$cents]);
            if($code)sql($db,'INSERT INTO coupon_redemptions VALUES(?,?,?)',[$id,$code,$uid]);
            $db->commit();
        }catch(Throwable $e){
            if($db->inTransaction())$db->rollBack();
            throw $e;
        }
        try {
            $returnUrl=$cfg['url'].'/?view=checkout&item='.rawurlencode($item);
            $experience=['shipping_preference'=>'NO_SHIPPING','user_action'=>'PAY_NOW',
                'return_url'=>$returnUrl.'&paypal=approved','cancel_url'=>$returnUrl.'&paypal=cancelled'];
            $info=paypalApi($p,'/v2/checkout/orders',['intent'=>'CAPTURE','payment_source'=>['paypal'=>['experience_context'=>$experience]],'purchase_units'=>[[
            'custom_id'=>$id,'payee'=>['merchant_id'=>$p['merchant_id']],'description'=>'UI Forge Premium · 30 days',
            'amount'=>['currency_code'=>'EUR','value'=>$quote['amount']]]]],$id);
        } catch (Throwable $error) {
            $db->prepare("UPDATE payments SET status='failed' WHERE id=?")->execute([$id]);
            notice($db,$uid,'The payment provider could not start checkout.');
            fail(502,'The payment provider could not start checkout.');
        }
        $db->prepare('UPDATE payments SET order_ref=? WHERE id=?')->execute([$info['id'],$id]);
        $host=$p['mode']==='sandbox'?'www.sandbox.paypal.com':'www.paypal.com';
        foreach($info['links']??[] as $link){
            if(!in_array($link['rel']??'',['payer-action','approve'],true))continue;
            $url=$link['href']??'';
            if(str_starts_with($url,'https://'.$host.'/'))reply(['order'=>$info['id'],'approval'=>$url]);
        }
        sql($db,"UPDATE payments SET status='failed' WHERE id=? AND status='pending'",[$id]);
        fail(502,'PayPal did not return a checkout link.');
    }
    $order=$input['order']??'';
    if(!is_string($order)||!preg_match('/^[A-Z0-9]+$/D',$order)) fail(422,'Invalid order.');
    $row=lookup($db,'SELECT * FROM payments WHERE order_ref=? AND user_id=? AND mode=?',[$order,$uid,$p['mode']]);
    if(!$row) fail(404,'Unknown order.');
    if($action==='cancel'){
        if(!sql($db,"UPDATE payments SET status='cancelled' WHERE id=? AND status='pending'",[$row['id']])->rowCount())fail(409,'Order is no longer pending.');
        notice($db,$uid,'Checkout cancelled.','cancel-'.$row['id']);
        reply(['cancelled'=>true]);
    }
    if($action!=='capture'||!in_array($row['status'],['pending','capturing','paid'],true)) fail(409,'Order closed.');
    if($row['status']==='pending'){
        if(entitlement($db,$cfg))fail(409,'Access already active.');
        if(strtotime($row['created_at'].' UTC')<time()-1800)fail(409,'Order expired. Please start again.');
        if(!sql($db,"UPDATE payments SET status='capturing' WHERE id=? AND status='pending'",[$row['id']])->rowCount())fail(409,'Refresh the order status.');
        try{paypalApi($p,"/v2/checkout/orders/$order/capture",[],'cap-'.$row['id']);}
        catch(RuntimeException $e){
            if($e->getCode()!==422) throw $e;
            $status=paypalApi($p,"/v2/checkout/orders/$order")['status']??'';
            if($status!=='COMPLETED'){
                $db->prepare("UPDATE payments SET status='declined' WHERE id=? AND status='capturing'")->execute([$row['id']]);
                notice($db,$uid,'Payment declined. No new access was granted.');
                fail(422,'Payment declined. Please choose another method.');
            }
        }
    }
    reconcile($db,$p,$order,'capture-'.$order,'capture');
    if(!lookup($db,"SELECT 1 FROM payments WHERE id=? AND status='paid'",[$row['id']])||!entitlement($db,$cfg)) fail(409,'No active membership.');
    reply(['confirmed'=>true,'item'=>$row['item_id']]);
}

function planPrice(PDO $db):int {
    return (int)sql($db,"SELECT amount FROM plans WHERE code='premium'")->fetchColumn();
}
function discounted(PDO $db,int $uid,string $code,bool $lock,int $basePrice,string $mode):int {
    $cents=$basePrice*100;
    if(!$code)return $cents;
    $coupon=lookup($db,"SELECT * FROM coupons WHERE enabled=1 AND code=? AND NOW()>=starts_at AND NOW()<ends_at".($lock?' FOR UPDATE':''),[$code]);
    if(!$coupon)fail(422,'Invalid or expired coupon.');
    $counts=lookup($db,"SELECT COUNT(*) n,COALESCE(SUM(r.user_id=?),0) mine FROM coupon_redemptions r JOIN payments p ON p.id=r.payment_id WHERE code=? AND p.mode=? AND (status IN ('paid','capturing') OR (status='pending' AND created_at>NOW()-INTERVAL 30 MINUTE))",[$uid,$code,$mode]);
    if($counts['n']>=$coupon['max_uses']||$counts['mine']>=$coupon['per_user'])fail(422,'This coupon has reached its limit.');
    $amount=(int)round(100*$coupon['amount']);
    $result=$cents-($coupon['kind']==='fixed'?$amount:intdiv($amount*$cents+5000,10000));
    if($result<100)fail(422,'Invalid discount.');
    return $result;
}
