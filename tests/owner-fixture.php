<?php
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
umask(0077);
$config=settings();$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
$email='owner@example.invalid';
$path=$config['data'].'/owner.key';
$pw=bin2hex(random_bytes(24));
if(!ownerId($db)){
    $id=createUser($db,'QA Owner',$email,'email',null,password_hash($pw,PASSWORD_DEFAULT));
    sql($db,'INSERT INTO profiles(user_id,verified_at) VALUES(?,NOW())',[$id]);
    $otp=OTPHP\TOTP::generate();
    file_put_contents($path,$otp->getSecret());
    sql($db,"INSERT INTO roles VALUES('owner',?,0,'[]')",[$id]);
}else{
    sql($db,'UPDATE users SET password_hash=? WHERE id=? AND email=?',[password_hash($pw,PASSWORD_DEFAULT),ownerId($db),$email]);
    $otp=OTPHP\TOTP::createFromSecret(trim(file_get_contents($path)));
    sql($db,'UPDATE roles SET last_step=0 WHERE user_id=?',[ownerId($db)]);
}
echo json_encode([$email,$pw,$otp->now()]);
