<?php
declare(strict_types=1);
function accountState(PDO $db,array $config,int $uid):array {
    $profile=lookup($db,'SELECT p.verified_at,p.last_login,p.avatar IS NOT NULL AS avatar,u.created_at FROM profiles p JOIN users u ON u.id=p.user_id WHERE user_id=?',[$uid]);
    $devices=sql($db,"SELECT device,last_seen,id=? AS current_device FROM sessions WHERE user_id=? AND (expires_at>NOW() OR remember_until>NOW()) ORDER BY last_seen DESC LIMIT 30",[$_SESSION['device'],$uid])->fetchAll();
    $isOwner=isAdminUser($db,$config,$uid);
    return compact('profile','devices')+['owner'=>$isOwner,'admin'=>adminAccess($db,$config),'owner_factor'=>$isOwner && requireOwnerFactor($config),
        'notifications'=>sql($db,'SELECT id,message,created_at,seen FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 30',[$uid])->fetchAll()];
}
function passwordInput(array $data):string {
    $password=$data['password']??null;
    if(!is_string($password)||mb_strlen($password)<8||strlen($password)>72||str_contains($password,"\0"))fail(422,'Use 8 characters or more, up to 72 bytes.');
    return password_hash($password,PASSWORD_DEFAULT);
}
function closeAccount(PDO $db,int $uid):void {
    global $config;
    if(!$uid || isAdminUser($db,$config??[],$uid))fail(403,'The owner cannot be removed.');
    $db->beginTransaction();
    revoke($db,$uid);
    $attachments=[];
    if(mysqlMode($db)&&$db->query("SHOW TABLES LIKE 'ai\_attachments'")->fetchColumn()){
        $attachments=sql($db,'SELECT id FROM ai_attachments WHERE user_id=?',[$uid])->fetchAll();
        if($db->query("SHOW TABLES LIKE 'ai\_assets'")->fetchColumn())
            $attachments=array_merge($attachments,sql($db,'SELECT a.id FROM ai_assets a JOIN ai_projects p ON p.id=a.project WHERE p.user_id=?',[$uid])->fetchAll());
        foreach(['ai_attachments','ai_projects','ai_conversations','ai_preferences'] as $t)
            sql($db,"DELETE FROM $t WHERE user_id=?",[$uid]);
    }
    foreach(['oauth_accounts','favorites','notifications','account_tokens','mobile_codes','mobile_library'] as $table)sql($db,"DELETE FROM $table WHERE user_id=?",[$uid]);
    sql($db,"UPDATE users SET name='Deleted account',email=?,provider_key=NULL,password_hash=NULL WHERE id=?",[bin2hex(random_bytes(18)).'@deleted.invalid',$uid]);
    sql($db,"UPDATE profiles SET state='deleted',avatar=NULL,verified_at=NULL,gift_until=NULL WHERE user_id=?",[$uid]);
    $db->commit();
    foreach($attachments as $f)@unlink($config["data"]."/studio-uploads/".$f["id"]);
}
function accountAction(PDO $db,array $config,string $action,array $a):never {
    if(!in_array($action,['contact','forgot','reset','verify','mfa','profile','read','resend','logout-all','password','unlink','delete'],true))fail(404,'Unknown action.');
    $uid=$_SESSION['uid']??0;
    limitAttempts($db,'account:'.$_SERVER['REMOTE_ADDR'].':'.$action,30);
    if($action==='contact'){
        limitAttempts($db,'contact:'.$_SERVER['REMOTE_ADDR'],5);
        $email=field($a,'email',254);
        if(!filter_var($email,FILTER_VALIDATE_EMAIL))fail(422,'Check the email address.');
        sql($db,'INSERT INTO contact_messages(name,email,body) VALUES(?,?,?)',[field($a,'name',80),$email,field($a,'body',1500)]);
        mailUser($email,'Message received','Thank you for contacting UI Forge. Your request has been saved.');
        reply(['message'=>'Your message has been received.']);
    }
    if($action==='forgot'){
        $email=strtolower(field($a,'email',254));
        limitAttempts($db,'reset:'.$email,3);
        $u=lookup($db,"SELECT id FROM users WHERE email=? AND password_hash IS NOT NULL",[$email]);
        if($u)sendLink($db,(int)$u['id'],'reset');
        reply(['message'=>'If an email account matches, check your inbox for a link.']);
    }
    if(in_array($action,['reset','verify'],true)){
        $hash=hash('sha256',field($a,'token',64));
        $db->beginTransaction();
        $token=lookup($db,'SELECT user_id FROM account_tokens WHERE digest=? AND purpose=? AND expires_at>NOW() FOR UPDATE',[$hash,$action]);
        if(!$token){$db->rollBack();fail(422,'Link expired or already used.');}
        $id=(int)$token['user_id'];
        sql($db,'DELETE FROM account_tokens WHERE digest=?',[$hash]);
        if($action==='reset'){
            sql($db,'UPDATE users SET password_hash=? WHERE id=?',[passwordInput($a),$id]);revoke($db,$id);
        }else sql($db,'UPDATE profiles SET verified_at=NOW() WHERE user_id=?',[$id]);
        $db->commit();
        $msg=$action==='reset'?'Password changed. Sign in again.':'Email verified.';
        notice($db,$id,$msg);reply(['message'=>$msg]);
    }
    if(!$uid)fail(401,'Sign in first.');
    switch($action){
        case 'mfa':verifyOwner($db,field($a,'code',32));break;
        case 'profile':
            $name=field($a,'name',80);
            if(preg_match('/\p{C}/u',$name))fail(422,'Invalid name.');
            sql($db,'UPDATE users SET name=? WHERE id=?',[$name,$uid]);break;
        case 'read':sql($db,'UPDATE notifications SET seen=1 WHERE user_id=?',[$uid]);break;
        case 'resend':
            limitAttempts($db,'verification:'.$uid,3);
            if(!sendLink($db,$uid,'verify'))fail(503,'Email delivery is not configured or is unavailable.');
            break;
        case 'logout-all':revoke($db,$uid);setIdentity(null);rememberCookie('');break;
        case 'password':
            $u=lookup($db,'SELECT password_hash FROM users WHERE id=?',[$uid]);
            if(!$u['password_hash']||!password_verify((string)($a['current']??''),$u['password_hash']))fail(403,'Current password is incorrect.');
            $db->beginTransaction();
            sql($db,'UPDATE users SET password_hash=? WHERE id=?',[passwordInput($a),$uid]);
            sql($db,"DELETE FROM account_tokens WHERE user_id=? AND purpose='reset'",[$uid]);
            revoke($db,$uid);$db->commit();setIdentity(null);rememberCookie('');
            notice($db,$uid,'Password changed. All devices were signed out.');break;
        case 'unlink':
        case 'delete':
            if(($_SESSION['fresh']??0)<time()-600)fail(403,'Sign out and sign in again before this change.');
            if($action==='delete'){
                if(($a['confirm']??'')!=='DELETE')fail(422,'Type DELETE to confirm.');
                closeAccount($db,$uid);setIdentity(null);rememberCookie('');
            }else{
                $provider=field($a,'provider',12);
                if(lookup($db,'SELECT id FROM users WHERE id=? AND provider=?',[$uid,$provider]))fail(403,'Keep the original sign-in method.');
                sql($db,'DELETE FROM oauth_accounts WHERE provider=? AND user_id=?',[$provider,$uid]);notice($db,$uid,'A linked sign-in method was removed.');
            }break;
        default:fail(404,'Unknown action.');
    }
    sendSession($db,$config);
}
function imageBytes(array $file):string {
    if(($file['error']??1)!==UPLOAD_ERR_OK || $file['size']>2097152 || !is_uploaded_file($file['tmp_name']))fail(422,'Use an image under 2 MB.');
    $info=@getimagesize($file['tmp_name']);
    if(!$info||!in_array($info[2],[IMAGETYPE_WEBP,IMAGETYPE_JPEG,IMAGETYPE_PNG],true)||$info[0]*$info[1]>8000000)fail(422,'Invalid image.');
    $src=@imagecreatefromstring(file_get_contents($file['tmp_name']));
    if(!$src)fail(422,'Cannot decode image.');
    $res=imagescale($src,min(1200,$info[0]));
    ob_start();imagewebp($res,null,84);return ob_get_clean();
}
