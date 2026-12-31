<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/store.php';
require __DIR__.'/platform.php';
umask(0077);
$config=settings();$db=database($config);
$id=filter_var($argv[1]??'',FILTER_VALIDATE_INT);
$user=$id?lookup($db,"SELECT u.email,u.provider FROM profiles p JOIN users u ON u.id=p.user_id WHERE p.user_id=? AND p.state='active' AND p.verified_at IS NOT NULL",[$id]):null;
if(!$user)exit("Usage: php backend/owner.php <verified-user-id> [--rotate] [--qr]\n");
$dir=$config['data'];
$lock=fopen("$dir/owner.lock",'c');
if(!flock($lock,LOCK_EX|LOCK_NB))exit("Enrollment already running.\n");
$current=ownerId($db);
if($current && ($current!==$id || !in_array('--rotate',$argv,true)))exit("Owner already enrolled. Rotation requires the same ID and --rotate.\n");
$testing=getenv('APP_ENV')==='testing';
$interactive=stream_isatty(STDIN)&&stream_isatty(STDOUT);
if(!$testing&&!$interactive)exit("Use a private interactive terminal.\n");
function privateInput():string {
    global $interactive;
    if($interactive)system('stty -echo');
    try{return trim((string)fgets(STDIN));}
    finally{if($interactive){system('stty echo');echo "\n";}}
}
if($interactive){
    echo "\033[?1049h\033[2J\033[H";
    register_shutdown_function(static function(){system('stty echo');echo "\033[2J\033[H\033[?1049l";});
    echo "UI Forge · Compte $id · ".$user['provider']."\nSaisissez votre adresse de connexion pour confirmer votre compte (saisie invisible) : ";
    if(!hash_equals(strtolower($user['email']),strtolower(privateInput())))exit("Identité différente.\n");
    if(!$current&&!lookup($db,"SELECT id FROM sessions WHERE user_id=? AND expires_at>NOW()+INTERVAL 11 HOUR + INTERVAL 45 MINUTE AND last_seen>NOW()-INTERVAL 15 MINUTE",[$id])){
        echo "Reconnectez-vous à UI Forge depuis Chrome puis relancez cette commande. Entrée pour fermer.";fgets(STDIN);exit(1);
    }
}
$otp=OTPHP\TOTP::generate();$otp->setLabel("Owner ".$id);$otp->setIssuer("UI Forge");
if(in_array('--qr',$argv,true)){
    $writer=new BaconQrCode\Writer(new BaconQrCode\Renderer\ImageRenderer(new BaconQrCode\Renderer\RendererStyle\RendererStyle(320),new BaconQrCode\Renderer\Image\SvgImageBackEnd()));
    $qr=$dir.'/setup-'.bin2hex(random_bytes(12)).'.svg';
    register_shutdown_function(static function()use($qr){if(is_file($qr))unlink($qr);});
    $writer->writeFile($otp->getProvisioningUri(),$qr);
    echo "Open the private QR locally in a browser: $qr\n";
}else{
    if(!$interactive)exit(1);
    echo "Configurer UI Forge dans une application TOTP de confiance.\nClé privée à saisir uniquement dans l’application (SHA-1, 6 chiffres, 30 secondes)\n\n".$otp->getSecret()."\n\n";
}
echo "Code à 6 chiffres de l’application (saisie invisible) : ";
$code=privateInput();
if(isset($qr))unlink($qr);
if(!preg_match('/^\d{6}$/D',$code)||!$otp->verify($code))exit("Not activated.\n");
$codes=[];for($i=0;$i<8;$i++)$codes[]=bin2hex(random_bytes(10));
$stored=json_encode(array_map(fn($v)=>hash('sha256',$v),$codes));
$key="$dir/owner.key";$prior=is_file($key)?file_get_contents($key):null;
if($prior===false)throw new RuntimeException('Cannot read previous owner key');
$tmp=tempnam($dir,'enroll-');
if(file_put_contents($tmp,$otp->getSecret(),LOCK_EX)!==strlen($otp->getSecret()))throw new RuntimeException();
$changed=false;
try{
    $db->beginTransaction();
    if(!lookup($db,"SELECT p.user_id FROM profiles p JOIN users u ON u.id=p.user_id WHERE p.user_id=? AND p.state='active' AND p.verified_at IS NOT NULL AND u.email=? FOR UPDATE",[$id,$user['email']]))throw new RuntimeException();
    if($current)sql($db,'UPDATE roles SET recovery=?,last_step=? WHERE user_id=?',[$stored,intdiv(time(),30),$id]);
    else sql($db,"INSERT INTO roles VALUES('owner',?,?,?)",[$id,intdiv(time(),30),$stored]);
    revoke($db,$id);
    if(!rename($tmp,$key))throw new RuntimeException();
    $changed=true;$db->commit();
}catch(Throwable $e){
    if($db->inTransaction())$db->rollBack();
    if($changed){if($prior!==null)file_put_contents($key,$prior,LOCK_EX);else unlink($key);}
    throw $e;
}finally{if(is_file($tmp))unlink($tmp);}
echo "\033[2J\033[HPropriétaire activé. Conservez ces codes à usage unique hors ligne.\n".implode("\n",$codes)."\nAppuyez sur Entrée après sauvegarde.\n";fgets(STDIN);
