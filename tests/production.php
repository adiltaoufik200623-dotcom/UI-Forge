<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/../backend/platform.php';
require __DIR__.'/../backend/agent/config.php';
putenv('APP_ENV=production');
putenv('DB_DSN=mysql:host=127.0.0.1;dbname=ui_forge;charset=utf8mb4');
putenv('DB_USER=fixture');
putenv('DB_PASSWORD='.bin2hex(random_bytes(24)));
putenv('GEMINI_API_KEY=');
foreach([['http://forge.example','live'],['https://forge.example','sandbox'],['https://forge.example','']] as [$url,$mode]){
    putenv("APP_URL=$url");
    putenv("PAYPAL_MODE=$mode");
    try{ settings(); }catch(RuntimeException $error){
        if($error->getMessage()==='Unsafe production configuration')continue;
        throw $error;
    }
    throw new RuntimeException('Unsafe configuration accepted');
}
putenv('APP_URL=https://forge.example');
putenv('PAYPAL_MODE=live');
$config=settings();
if(!requireOwnerFactor($config) || studioConfig()['ready'] || isset($config['local_owner_password']))throw new RuntimeException('Development settings active');
echo "OK production origin, mode, owner factor and local configuration isolation\n";
