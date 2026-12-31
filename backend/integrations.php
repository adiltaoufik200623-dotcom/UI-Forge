<?php
declare(strict_types=1);
function integrationStatus(PDO $db,array $cfg):array {
    $services=[];
    $add=function($key,$name,$status,$detail,$probe=false)use(&$services){
        $services[]=compact('key','name','status','detail','probe');
    };
    $enabled=availableProviders($cfg);
    $https=str_starts_with($cfg['url'],'https://');
    foreach(['google'=>'Google','github'=>'GitHub'] as $key=>$label){
        $ok=in_array($key,$enabled,true);
        $state=$ok?'Verification required':(array_filter($cfg[$key]??[])?'Configuration error':'Not configured');
        if($ok && lookup($db,'SELECT 1 FROM oauth_accounts WHERE provider=? LIMIT 1',[$key]))$state='Connected';
        $add($key,$label.' OAuth',$state,callbackUri($cfg,$key),$ok);
    }
    $p=$cfg['paypal']??[];
    $ready=quotePlan($cfg);
    $mode=$p['mode']??'sandbox';
    $state=$ready?ucfirst($mode):(!empty($p['client_id'])||!empty($p['secret'])?'Configuration error':'Not configured');
    $add('paypal','PayPal',$state,'Checkout · EUR · manual renewal',(bool)$ready && !empty($p['webhook_id']));
    $add('card','Card payments','Not configured','Payzone merchant test access required');
    $smtp=$cfg['smtp']??[];
    $mail=!empty($smtp['user'])&&!empty($smtp['password'])&&!empty($smtp['host'])&&filter_var($smtp['from']??'',FILTER_VALIDATE_EMAIL);
    $add('smtp','SMTP',$mail?'Verification required':(!empty($smtp['user'])?'Configuration error':'Not configured'),'Authenticated TLS · no email sent',$mail);
    $add('mysql','MySQL',mysqlMode($db)?'Connected':'Configuration error','PDO · utf8mb4',true);
    $add('https','HTTPS',$https?(!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off'?'Connected':'Configuration error'):'Not configured',$cfg['url']);
    $add('webhook','Webhooks',!empty($p['webhook_id'])?($https?'Verification required':'Configuration error'):'Not configured','/api/paypal/webhook',$ready&&$https&&!empty($p['webhook_id']));
    return $services;
}
function checkIntegration(PDO $db,array $cfg,string $key):string {
    $list=array_column(integrationStatus($db,$cfg),null,'key');
    if(empty($list[$key]['probe']))fail(422,'Complete the configuration first.');
    limitAttempts($db,'integration:'.$key,6);
    try{
        if($key==='mysql')return (int)$db->query('SELECT 1')->fetchColumn()===1?'Connected':'Configuration error';
        if(getenv('APP_ENV')==='testing')return 'Verification required';
        if($key==='smtp'){
            $mail=smtpClient($cfg['smtp']);
            if(!$mail->smtpConnect())throw new RuntimeException();
            $mail->smtpClose();return 'Connected · authenticated SMTP';
        }
        if($key==='paypal'||$key==='webhook'){
            $p=$cfg['paypal'];
            $hook=paypalApi($p,'/v1/notifications/webhooks/'.rawurlencode($p['webhook_id']));
            if(($hook['id']??'')!==$p['webhook_id']||($hook['url']??'')!==$cfg['url'].'/api/paypal/webhook')return 'Configuration error · webhook URL or ID';
            $events=array_column($hook['event_types']??[],'name');
            if(!in_array('*',$events,true)&&array_diff(['PAYMENT.CAPTURE.COMPLETED','PAYMENT.CAPTURE.REFUNDED','PAYMENT.CAPTURE.REVERSED','PAYMENT.CAPTURE.DECLINED'],$events))return 'Configuration error · missing event types';
            return 'Connected · API and webhook registration. Delivery still requires a test.';
        }
        $url=['google'=>'https://accounts.google.com/.well-known/openid-configuration','github'=>'https://api.github.com/meta'][$key];
        if(!providerRequest($url))throw new RuntimeException();
        return 'Provider reachable · verify credentials by signing in';
    }catch(Throwable){return 'Configuration error · check credentials and network';}
}
