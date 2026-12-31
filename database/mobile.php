<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
require_once __DIR__.'/../backend/store.php';
require_once __DIR__.'/../backend/platform.php';

// Keep DDL credentials outside the web application. Rollback archives all three
// tables in place in one atomic rename. The next up resumes the existing data.
function migrateMobile(PDO $db,string $action,string $grantee=''):void {
    $schema=$db->query('SELECT DATABASE()')->fetchColumn();
    if(!in_array($schema,['ui_forge','ui_forge_test'],true) || !in_array($action,['up','down'],true))throw new InvalidArgumentException();
    $tables=['mobile_catalog'=>'SELECT, UPDATE(visible)','mobile_library'=>'SELECT, INSERT, UPDATE(style_json), DELETE','mobile_codes'=>'SELECT, INSERT, DELETE'];
    $names=$db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    $rename=[];
    foreach($tables as $name=>$rights){
        $old=$name.'_bak003';
        if(in_array($name,$names,true)&&in_array($old,$names,true))throw new RuntimeException('Conflicting mobile tables');
        [$from,$to]=$action==='down'?[$name,$old]:[$old,$name];
        if(in_array($from,$names,true))$rename[]="$from TO $to";
    }
    if($rename)$db->exec('RENAME TABLE '.implode(',',$rename));
    if($action==='down')return;
    foreach(explode(';',file_get_contents(__DIR__.'/migrations/003_mobile.sql')) as $statement)
        if(trim($statement)!=='')$db->exec($statement);
    $rows=json_decode(file_get_contents(__DIR__.'/../mobile/server/catalog.json'),true,10,JSON_THROW_ON_ERROR);
    $ids=json_decode(file_get_contents(__DIR__.'/../mobile/server/items.json'),true,2,JSON_THROW_ON_ERROR);
    if(array_keys($rows)!==$ids || count($rows)!==100 || count(array_filter($rows,fn($r)=>$r['app']))!==40)throw new RuntimeException('Invalid catalog');
    $db->beginTransaction();
    foreach($rows as $id=>$r){
        $kind=$r['app']?'template':'component';
        sql($db,'INSERT INTO mobile_catalog(id,kind,title,category,premium) VALUES(?,?,?,?,0) ON DUPLICATE KEY UPDATE title=?,category=?,kind=?,premium=0',
            [$id,$kind,$r['title'],$r['category'],$r['title'],$r['category'],$kind]);
    }
    $db->commit();
    if($grantee!==''){
        if(!preg_match('/^[A-Za-z0-9_]+$/D',$grantee))throw new InvalidArgumentException();
        foreach($tables as $name=>$rights)$db->exec("GRANT $rights ON `$schema`.`$name` TO '$grantee'@'127.0.0.1'");
    }
}
if(realpath($_SERVER['SCRIPT_FILENAME'])===__FILE__){
    $config=settings();
    $db=database(['dsn'=>$config['dsn'],'db_user'=>getenv('MIGRATION_USER')?:$config['db_user'],'db_password'=>getenv('MIGRATION_PASSWORD')?:$config['db_password']]);
    migrateMobile($db,$argv[1]??'up',getenv('APP_ENV')==='testing'?'':$config['db_user']);
}
