<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit;
require __DIR__.'/../backend/store.php';
require __DIR__.'/../backend/platform.php';
$config=settings();
$name=database($config)->query('SELECT DATABASE()')->fetchColumn();
$user=$config['db_user'];
if(!in_array($name,['ui_forge','ui_forge_test'],true)||!preg_match('/^\w+$/D',$user))exit(1);
$db=database(array_replace($config,['db_user'=>getenv('MIGRATION_USER')?:$user,'db_password'=>getenv('MIGRATION_PASSWORD')?:$config['db_password']]));
$action=$argv[1]??'up';
if(!in_array($action,['up','down'],true))exit(1);
$part=$argv[2]??'all';
if(!in_array($part,['all','006','007'],true))exit(1);
$versions=['006'=>'studio','007'=>'studio_assets'];
if($action==='down')$versions=array_reverse($versions,true);
foreach($versions as $version=>$slug){
if($part!=='all'&&$version!==$part)continue;
$sql=file_get_contents(__DIR__."/migrations/{$version}_{$slug}.sql");
preg_match_all('/CREATE TABLE IF NOT EXISTS (ai_\w+)/',$sql,$matches);
$tables=$db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
$rename=[];
foreach($matches[1] as $t){
    [$a,$b]=$action==='up'?[$t.'_bak'.$version,$t]:[$t,$t.'_bak'.$version];
    if(in_array($a,$tables,true))$rename[]="$a TO $b";
}
if($rename)$db->exec('RENAME TABLE '.implode(',',$rename));
if($action==='up'){
    foreach(explode(';',$sql) as $q)if(trim($q)!=='')$db->exec($q);
    foreach($matches[1] as $t){
        $rights=match($t){'ai_usage','ai_messages'=>'SELECT,INSERT,UPDATE',default=>'SELECT,INSERT,UPDATE,DELETE'};
        if(getenv('APP_ENV')!=='testing')$db->exec("GRANT $rights ON $name.$t TO '$user'@'127.0.0.1'");
    }
}
echo "$name $version $action OK\n";
}
