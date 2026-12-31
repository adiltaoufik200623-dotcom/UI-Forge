<?php
declare(strict_types=1);

// The system browser and the app have distinct cookie jars. Only the initiating
// session has the random device secret. Neither code is a PHP session ID.
function mobileStart(PDO $db,array $config,array $input):never {
    mobileFields($input,['mobile','provider']);
    $provider=$input['provider']??null;
    if(!mysqlMode($db)||!in_array($provider,availableProviders($config),true))fail(422,'Invalid provider.');
    limitAttempts($db,'mobile-start:'.$_SERVER['REMOTE_ADDR'],12);
    $ticket=bin2hex(random_bytes(32));
    $_SESSION['mobile_device']=bin2hex(random_bytes(32));
    sql($db,'DELETE FROM mobile_codes WHERE expires_at<=NOW()');
    sql($db,'INSERT INTO mobile_codes(digest,device,provider,expires_at) VALUES(?,?,?,NOW()+INTERVAL 60 SECOND)',
        [hash('sha256',$ticket),hash('sha256',$_SESSION['mobile_device']),$provider]);
    reply(['browser'=>'/api/mobile/authorize?ticket='.$ticket]);
}
function mobileConsume(PDO $db,string $token,?string $device):array {
    $hash=hash('sha256',$token);
    $db->beginTransaction();
    $row=lookup($db,'SELECT * FROM mobile_codes WHERE digest=? AND expires_at>NOW() FOR UPDATE',[$hash]);
    if(!$row || ($device===null)!==($row['user_id']===null) || ($device!==null&&!hash_equals($row['device'],hash('sha256',$device)))){
        $db->rollBack();fail(403,'Invalid or expired code.');
    }
    sql($db,'DELETE FROM mobile_codes WHERE digest=?',[$hash]);
    $db->commit();
    return $row;
}
function mobileAuthorize(PDO $db,array $config):never {
    limitAttempts($db,'mobile-browser:'.$_SERVER['REMOTE_ADDR'],30);
    mobileFields($_GET,['ticket']);
    $row=mobileConsume($db,field($_GET,'ticket',64),null);
    beginOAuth($config,['provider'=>$row['provider'],'mobile'=>'native'],$row['device']);
}
function mobileComplete(PDO $db,int $uid,array $flow):never {
    $code=bin2hex(random_bytes(12));
    sql($db,'INSERT INTO mobile_codes(digest,device,provider,user_id,expires_at) VALUES(?,?,?,?,NOW()+INTERVAL 60 SECOND)',
        [hash('sha256',$code),$flow['device'],$flow['provider'],$uid]);
    header('Content-Type: text/plain; charset=utf-8');
    echo "UI Forge · Paste this code only in the app that opened this browser within 60 seconds.\n\n".$code;
    exit;
}
function mobilePair(PDO $db,array $config,array $input):never {
    limitAttempts($db,'mobile-pair:'.$_SERVER['REMOTE_ADDR'],12);
    mobileFields($input,['code']);
    if($_GET||isset($_SESSION['uid'])||empty($_SESSION['mobile_device']))fail(403,'Start from this device.');
    $row=mobileConsume($db,field($input,'code',24),$_SESSION['mobile_device']);
    $uid=(int)$row['user_id'];
    if(!lookup($db,"SELECT user_id FROM profiles WHERE user_id=? AND state='active' AND verified_at IS NOT NULL",[$uid]))fail(403,'Account unavailable.');
    setIdentity($uid);
    registerSession($db,$uid);
    sendSession($db,$config);
}
