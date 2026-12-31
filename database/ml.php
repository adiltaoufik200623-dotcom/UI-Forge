<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit;
require __DIR__.'/../backend/store.php';
require __DIR__.'/../backend/platform.php';
$cfg=settings();
$db=database(array_replace($cfg,['db_user'=>getenv('MIGRATION_USER')?:$cfg['db_user'],'db_password'=>getenv('MIGRATION_PASSWORD')?:$cfg['db_password']]));
$name=$db->query('SELECT DATABASE()')->fetchColumn();
if(!in_array($name,['ui_forge','ui_forge_test'],true))throw new RuntimeException();
$action=$argv[1]??'up';
if(!in_array($action,['up','down'],true))exit(1);
$tables=$db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
$changes=[];
foreach(['ml_search','ml_mapping'] as $t){
    [$a,$b]=$action==='up'?[$t.'_bak005',$t]:[$t,$t.'_bak005'];
    if(in_array($a,$tables,true))$changes[]="$a TO $b";
}
if($changes)$db->exec('RENAME TABLE '.implode(',',$changes));
if($action==='down')exit;
foreach(explode(';',file_get_contents(__DIR__.'/migrations/005_ml.sql')) as $query)if(trim($query)!=='')$db->exec($query);
if(!in_array('selected_item',$db->query('SHOW COLUMNS FROM ml_search')->fetchAll(PDO::FETCH_COLUMN),true))
    $db->exec('ALTER TABLE ml_search ADD selected_item VARCHAR(96) NULL AFTER selected');
$sets=[
'web'=>[
'bouton'=>'0 block-billing block-delivery block-feedback',
'carte'=>'1 block-pass block-stride block-escapes block-receipt block-pulse block-insights',
'formulaire'=>'3 block-address block-brief block-contact block-returns block-verify block-voucher block-upload block-poll block-tags',
'modale'=>'block-bag',
'navigation'=>'2 block-atlas block-dock block-market block-orbit-nav block-peak block-rail block-agency-footer block-shop-footer',
'tableau'=>'block-export-table block-paginator block-ledger block-compare-plans block-team block-stock'],
'mobile'=>[
'bouton'=>'slide_confirm wishlist item_counter segment_control service_rating',
'carte'=>'flight_pass shipment_card access_pass balance profile activity_ring weekly_stats dose_log',
'formulaire'=>'sign_in return_form passcode password_meter promo_code chat_composer review stock_alert',
'modale'=>'delete_dialog quick_actions',
'navigation'=>'tab_dock order_steps welcome chapter_list',
'tableau'=>'order_archive access_roles']];
$db->beginTransaction();
foreach($sets as $platform=>$groups)foreach($groups as $category=>$items)foreach(explode(' ',$items) as $item){
    $source=$platform==='web'?'components':"mobile_catalog WHERE kind='component'";
    if(!lookup($db,"SELECT id FROM (SELECT id FROM $source) c WHERE id=?",[$item]))throw new RuntimeException($item);
    sql($db,'INSERT INTO ml_mapping(platform,item,category) VALUES(?,?,?) ON DUPLICATE KEY UPDATE item=item',[$platform,$item,$category]);
}
$db->commit();
$user=$cfg['db_user'];
if(!preg_match('/^\w+$/D',$user))exit(1);
foreach(['ml_search'=>'SELECT,INSERT,UPDATE(selected,selected_item,helpful)','ml_mapping'=>'SELECT,INSERT,UPDATE'] as $table=>$grant)
    if(getenv('APP_ENV')!=='testing')$db->exec("GRANT $grant ON $name.$table TO '$user'@'127.0.0.1'");
echo "$name 005 OK\n";
