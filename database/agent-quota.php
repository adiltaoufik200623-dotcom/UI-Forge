<?php
if(PHP_SAPI!=='cli')exit;
require 'backend/store.php';require 'backend/platform.php';
$c=settings();
$db=database(array_replace($c,['db_user'=>getenv('MIGRATION_USER')?:$c['db_user'],'db_password'=>getenv('MIGRATION_PASSWORD')?:$c['db_password']]));
if(!in_array($db->query('SELECT DATABASE()')->fetchColumn(),['ui_forge','ui_forge_test'],true))exit(1);
if(!in_array($argv[1]??'up',['up','down'],true))exit(1);
$cols=$db->query('SHOW COLUMNS FROM ai_usage')->fetchAll(PDO::FETCH_COLUMN);
if(($argv[1]??'up')==='down'){
 if(in_array('access_tier',$cols))$db->exec('ALTER TABLE ai_usage RENAME COLUMN access_tier TO tier_backup');
}elseif(in_array('tier_backup',$cols))$db->exec('ALTER TABLE ai_usage RENAME COLUMN tier_backup TO access_tier');
elseif(!in_array('access_tier',$cols))$db->exec(file_get_contents(__DIR__.'/migrations/008_agent_quota.sql'));
echo "008 OK\n";
