<?php
declare(strict_types=1);
use PHPMailer\PHPMailer\PHPMailer;
use OTPHP\TOTP;
require_once __DIR__.'/vendor/autoload.php';

function settings(): array {
    $test=getenv('APP_ENV')==='testing';
    $production=getenv('APP_ENV')==='production';
    if(PHP_SAPI==='fpm-fcgi' && !$production)throw new RuntimeException('Explicit production environment required');
    $cfg=$test ? (is_file(__DIR__.'/var/test.local.php') ? require __DIR__.'/var/test.local.php' : []) :
        (!$production && is_file(__DIR__.'/config.local.php') ? require __DIR__.'/config.local.php' : []);
    foreach(['DB_DSN'=>'dsn','DB_USER'=>'db_user','DB_PASSWORD'=>'db_password','APP_URL'=>'url','ADMIN_EMAIL'=>'admin_email','ADMIN_PASSWORD'=>'admin_password','ADMIN_PASSWORD_HASH'=>'admin_password_hash'] as $env=>$key){
        $val=getenv($env);
        if($val!==false && $val!=='') $cfg[$key]=$val;
    }
    foreach(['google'=>['id','secret'],'github'=>['id','secret'],
        'paypal'=>['mode','client_id','secret','merchant_id','webhook_id','mad_per_eur'],
        'smtp'=>['host','port','user','password','from']] as $section=>$fields)
        foreach($fields as $field){
            $val=getenv(strtoupper($section.'_'.$field));
            if($val!==false && $val!=='') $cfg[$section][$field]=$val;
        }
    foreach(['GOOGLE_CLIENT_ID'=>'google.id','GOOGLE_CLIENT_SECRET'=>'google.secret','GITHUB_CLIENT_ID'=>'github.id','GITHUB_CLIENT_SECRET'=>'github.secret','PAYPAL_CLIENT_SECRET'=>'paypal.secret','SMTP_USERNAME'=>'smtp.user','SMTP_FROM_EMAIL'=>'smtp.from'] as $env=>$target){
        [$group,$field]=explode('.',$target);
        $val=getenv($env);
        if($val!==false && $val!=='') $cfg[$group][$field]=$val;
    }
    if($test && ($cfg['paypal']['mode']??'sandbox')!=='sandbox')throw new RuntimeException('Live mode forbidden during tests');
    $cfg['db_password']??='';
    $cfg['data']=__DIR__.($test?'/var/testing':'/var');
    if(!is_dir($cfg['data'])) mkdir($cfg['data'],0700,true);
    $cfg['url']=rtrim($cfg['url']??'http://127.0.0.1:3000','/');
    if(!preg_match('~^https?://[a-zA-Z0-9.-]+(:[0-9]+)?$~D',$cfg['url'])) throw new RuntimeException('Invalid origin');
    if($test && !preg_match('/dbname=ui_forge_test(;|$)/',$cfg['dsn']??''))throw new RuntimeException('Test DB required');
    if($production && (empty($cfg['db_user']) || empty($cfg['db_password']) || !str_starts_with($cfg['url'],'https://') || !str_starts_with($cfg['dsn']??'','mysql:') || ($cfg['paypal']['mode']??'')!=='live')) throw new RuntimeException('Unsafe production configuration');
    if(!$test)$cfg['paypal']=['mode'=>$production?'live':'sandbox'];
    return $cfg;
}
function sql(PDO $db,string $query,array $params=[]): PDOStatement {
    $stmt=$db->prepare($query);$stmt->execute($params);return $stmt;
}
// Neither favorites table has a timestamp. Count only successful new inserts.
function addFavorite(PDO $db,string $query,array $args):void {
    $db->beginTransaction();
    try {
        if(sql($db,$query,$args)->rowCount()===1)
            $db->exec("INSERT INTO settings(code,content) VALUES(CONCAT('favorites:',UTC_DATE()),JSON_OBJECT('n',1))
                ON DUPLICATE KEY UPDATE content=JSON_OBJECT('n',CAST(content->>'$.n' AS UNSIGNED)+1)");
        $db->commit();
    } catch(Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}
function field(array $a,string $key,int $max,bool $required=true):string {
    $s=$a[$key]??'';
    if(!is_string($s)||mb_strlen($s)>$max||($required && trim($s)==='')||str_contains($s,"\0")) fail(422,"Check the $key field.");
    return trim($s);
}
function mysqlMode(PDO $db):bool {return $db->getAttribute(PDO::ATTR_DRIVER_NAME)==='mysql';}
function smtpClient(array $smtp):PHPMailer {
        $mail=new PHPMailer(true);$mail->isSMTP();$mail->Host=$smtp['host'];$mail->Port=(int)($smtp['port']??587);
        $mail->Timeout=8;$mail->SMTPAuth=true;$mail->Username=$smtp['user'];$mail->Password=$smtp['password'];
        $mail->SMTPSecure=$mail->Port===465?PHPMailer::ENCRYPTION_SMTPS:PHPMailer::ENCRYPTION_STARTTLS;
        return $mail;
}
function mailUser(string $address,string $subject,string $content,string $link=''):bool {
    global $config;
    $smtp=$config['smtp']??[];
    $html='<html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#faf7f3"><main style="max-width:560px;margin:auto;padding:6%;font:16px/1.6 Arial;color:#261d18"><b>UI Forge</b><h2>'.htmlspecialchars($subject).'</h2><p>'.nl2br(htmlspecialchars($content)).'</p>'.($link?'<a style="background:#241f1a;color:white;padding:12px 20px" href="'.htmlspecialchars($link,ENT_QUOTES).'">Continue securely</a>':'').'<p style="font-size:12px;color:#68584c">Security reminder · Never share your password or verification codes.</p></main></body></html>';
    if(getenv('APP_ENV')==='testing'){
        file_put_contents($config['data'].'/outbox.jsonl',json_encode(compact('address','subject','content','link','html'))."\n",FILE_APPEND|LOCK_EX);
        return true;
    }
    if(empty($smtp['host'])||empty($smtp['from']))return false;
    try{
        $mail=smtpClient($smtp);
        $mail->setFrom($smtp['from'],'UI Forge');$mail->addAddress($address);
        $mail->CharSet='UTF-8';$mail->isHTML(true);$mail->Subject=$subject;
        $mail->Body=$html;
        $mail->AltBody=$content."\n".$link;return $mail->send();
    }catch(Throwable){error_log('UI Forge: SMTP delivery failed');return false;}
}
function notice(PDO $db,int $id,string $message,?string $key=null):void {
    if(!mysqlMode($db))return;
    try{sql($db,'INSERT INTO notifications(user_id,message,event_key) VALUES(?,?,?)',[$id,$message,$key]);}
    catch(PDOException $e){if($e->getCode()==='23000' && $key)return;throw $e;}
    $user=lookup($db,'SELECT email FROM users WHERE id=?',[$id]);
    if($user)mailUser($user['email'],'UI Forge · Account update',$message);
}
function sendLink(PDO $db,int $id,string $purpose):bool {
    global $config;
    $email=lookup($db,'SELECT email FROM users WHERE id=?',[$id])['email'];
    $raw=bin2hex(random_bytes(32));
    $reset=$purpose==='reset';
    sql($db,'INSERT INTO account_tokens(user_id,purpose,digest,expires_at) VALUES(?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 30 MINUTE)) ON DUPLICATE KEY UPDATE digest=?,expires_at=DATE_ADD(UTC_TIMESTAMP(),INTERVAL 30 MINUTE)',[$id,$purpose,hash('sha256',$raw),hash('sha256',$raw)]);
    return mailUser($email,$reset?'Reset your password':'Verify your email','Use this one-time link within 30 minutes. Ignore this email if you did not request it.',$config['url'].'/?view='.$purpose.'#'.$raw);
}
function configuredAdminEmail(array $config):?string {
    $email=strtolower(trim((string)($config['admin_email']??'')));
    return ($email!=='' && strlen($email)<=254 && filter_var($email,FILTER_VALIDATE_EMAIL)) ? $email : null;
}
function adminPasswordValid(array $config,string $password):bool {
    $stored=trim((string)($config['admin_password_hash']??''));
    if($stored==='')$stored=(string)($config['admin_password']??'');
    if($stored==='')return false;
    return password_get_info($stored)['algo']!==null ? password_verify($password,$stored) : hash_equals($stored,$password);
}
function ownerId(PDO $db):int {
    return mysqlMode($db)?(int)(lookup($db,"SELECT user_id FROM roles WHERE role_name='owner'",[])['user_id']??0):0;
}
function requireOwnerFactor(array $config):bool {
    // Fail closed outside the explicitly opted-in, direct local PHP server.
    $env=getenv('APP_ENV');
    if(PHP_SAPI!=='cli-server' || !in_array($env,['local','testing'],true))return true;
    $testing=$env==='testing';
    $enabled=$testing ? getenv('FORGE_TEST_LOCAL_OWNER')==='1' : ($config['local_owner_password']??false)===true;
    $port=$testing?'3097':'3000';
    $host='127.0.0.1:'.$port;
    if(!$enabled || ($config['url']??'')!=='http://'.$host ||
       ($_SERVER['SERVER_NAME']??'')!=='127.0.0.1' || (string)($_SERVER['SERVER_PORT']??'')!==$port ||
       ($_SERVER['REMOTE_ADDR']??'')!=='127.0.0.1' || ($_SERVER['HTTP_HOST']??'')!==$host)return true;
    foreach($_SERVER as $key=>$value){
        if(str_starts_with($key,'HTTP_X_FORWARDED') || in_array($key,['HTTP_FORWARDED','HTTP_X_REAL_IP','HTTP_VIA'],true))return true;
    }
    return false;
}
function isAdminUser(PDO $db,array $config,int $uid):bool {
    if(!mysqlMode($db) || $uid<=0)return false;
    $row=lookup($db,"SELECT state,verified_at FROM profiles WHERE user_id=?",[$uid]);
    if(!$row || $row['state']!=='active' || !$row['verified_at'])return false;
    return ownerId($db)===$uid;
}
function adminAccess(PDO $db,?array $config=null):bool {
    $config??=$GLOBALS['config']??[];
    $uid=(int)($_SESSION['uid']??0);
    return $uid>0 && isAdminUser($db,$config,$uid) && (!requireOwnerFactor($config) || ($_SESSION['mfa']??0)>time()-900);
}
function adminWriteSensitiveOk(PDO $db,array $config):bool {
    return adminAccess($db,$config) && (!requireOwnerFactor($config) || ($_SESSION['mfa']??0)>time()-300);
}
function revoke(PDO $db,int $uid):void {sql($db,'DELETE FROM sessions WHERE user_id=?',[$uid]);}
function rememberCookie(string $value):void {
    global $config;
    setcookie(getenv('APP_ENV')==='testing'?'forge_test_device':'forge_device',$value,['path'=>'/','expires'=>$value?time()+2592000:1,'httponly'=>true,'secure'=>str_starts_with($config['url'],'https://'),'samesite'=>'Lax']);
}
function registerSession(PDO $db,int $uid,bool $remember=false,bool $restored=false):void {
    global $config;
    if(!mysqlMode($db))return;
    if((lookup($db,'SELECT state FROM profiles WHERE user_id=?',[$uid])['state']??'active')!=='active'){
        setIdentity(null);fail(403,'Account unavailable.');
    }
    $sid=bin2hex(random_bytes(32));$_SESSION['device']=$sid;
    $_SESSION['fresh']=$restored?0:time();
    $token=$remember && !isAdminUser($db,$config??[],$uid) ? bin2hex(random_bytes(32)):'';
    rememberCookie($token);
    sql($db,"INSERT INTO sessions(id,user_id,device,last_seen,expires_at,remember_hash,remember_until) VALUES(?,?,?,NOW(),NOW()+INTERVAL 12 HOUR,?,?)",
      [$sid,$uid,substr(preg_replace('/[^ -~]/','',$_SERVER['HTTP_USER_AGENT']??'Browser'),0,150),$token?hash('sha256',$token):null,$token?gmdate('Y-m-d H:i:s',time()+2592000):null]);
    sql($db,"INSERT INTO profiles(user_id,last_login) VALUES(?,NOW()) ON DUPLICATE KEY UPDATE last_login=NOW()",[$uid]);
}
function validateDevice(PDO $db):void {
    global $config;
    if(!mysqlMode($db))return;
    if(isset($_SESSION['uid'])){
        $row=lookup($db,"SELECT s.id FROM sessions s JOIN profiles p ON p.user_id=s.user_id WHERE s.id=? AND s.user_id=? AND p.state='active' AND s.expires_at>NOW() AND s.last_seen>NOW()-INTERVAL 2 HOUR",[$_SESSION['device']??'',$_SESSION['uid']]);
        if(!$row)setIdentity(null);
        else sql($db,'UPDATE sessions SET last_seen=NOW() WHERE id=? AND last_seen<NOW()-INTERVAL 1 MINUTE',[$row['id']]);
    }
    $cookie=getenv('APP_ENV')==='testing'?'forge_test_device':'forge_device';
    if(empty($_SESSION['uid']) && !empty($_COOKIE[$cookie])){
        $hash=hash('sha256',$_COOKIE[$cookie]);
        $row=lookup($db,'SELECT user_id FROM sessions WHERE remember_hash=? AND remember_until>NOW()',[$hash]);
        if($row && sql($db,'DELETE FROM sessions WHERE remember_hash=?',[$hash])->rowCount() && !isAdminUser($db,$config??[],(int)$row['user_id'])){
            setIdentity((int)$row['user_id']);registerSession($db,(int)$row['user_id'],true,true);
        }else rememberCookie('');
    }
}
function verifyOwner(PDO $db,string $code):void {
    global $config;
    $uid=$_SESSION['uid']??0;
    if(!$uid || $uid!==ownerId($db))fail(403,'Owner access required.');
    limitAttempts($db,'two-factor:'.$uid,8);
    $db->beginTransaction();
    $row=lookup($db,'SELECT * FROM roles WHERE user_id=? FOR UPDATE',[$uid]);
    $step=intdiv(time(),30);
    $codes=json_decode($row['recovery'],true);
    $key=array_search(hash('sha256',$code),$codes,true);
    if($key!==false){
        unset($codes[$key]);sql($db,'UPDATE roles SET recovery=? WHERE user_id=?',[json_encode(array_values($codes)),$uid]);
    }else{
        $keyFile=$config['data'].'/owner.key';
        if(!is_readable($keyFile)){
            $db->rollBack();
            error_log('UI Forge: owner factor unavailable');
            fail(503,'Owner verification unavailable. Use a recovery code or contact the operator.');
        }
        $secret=trim((string)file_get_contents($keyFile));
        if(!preg_match('/^[A-Z2-7]{24,128}$/D',$secret)){
            $db->rollBack();fail(503,'Owner verification unavailable.');
        }
        if($step<=$row['last_step'] || !preg_match('/^\d{6}$/D',$code) || !TOTP::createFromSecret($secret)->verify($code)){
            $db->rollBack();fail(403,'Invalid or already used. Wait for a new code.');
        }
        sql($db,'UPDATE roles SET last_step=? WHERE user_id=?',[$step,$uid]);
    }
    sql($db,"INSERT INTO admin_logs(actor,action,target) VALUES(?,'mfa',?)",[$uid,$key===false?'totp':'recovery']);
    $db->commit();session_regenerate_id(true);$_SESSION['mfa']=time();$_SESSION['csrf']=bin2hex(random_bytes(32));
}
