<?php
// Local fixtures exist only inside a rolled-back transaction on the isolated schema.
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
require 'backend/intelligence.php';
$config=settings();
$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
function expectMetric(bool $ok,string $name):void{
    if(!$ok)throw new RuntimeException($name);
}
$uid=(int)ownerId($db);
if(!$uid)exit(1);
$_SESSION=['uid'=>$uid];
$_GET=['from'=>gmdate('Y-m-d'),'to'=>gmdate('Y-m-d')];
$db->beginTransaction();
try {
    $baseline=forgeAnalytics($db,$config);
    $delta=static function(array $result,string $key)use($baseline):float{
        return round((float)$result['series'][0][$key]-(float)$baseline['series'][0][$key],2);
    };
    foreach(['mobile:apex','web-fixture'] as $item)
        sql($db,'INSERT INTO downloads(user_id,item_id) VALUES(?,?)',[$uid,$item]);
    foreach(['sandbox','live'] as $mode){
        $id=bin2hex(random_bytes(16));
        sql($db,"INSERT INTO payments(id,user_id,plan,mode,method,amount,currency,merchant,status,paid_at)
            VALUES(?,?,'premium',?,'paypal',15,'EUR','TEST','paid',UTC_TIMESTAMP())",[$id,$uid,$mode]);
        sql($db,"INSERT INTO settings(code,content) VALUES(?,JSON_OBJECT('centimes',15750))",['mad:'.$id]);
    }
    $report=forgeAnalytics($db,$config);
    expectMetric($delta($report,'downloads')===2.0,'All downloads');
    expectMetric($delta($report,'mobileDownloads')===1.0,'Mobile namespace');
    expectMetric($delta($report,'revenue')===157.5,'MAD at purchase and sandbox exclusion');
    expectMetric((float)$report['totals']['revenue']-(float)$baseline['totals']['revenue']===157.5,'All-time revenue');
    sql($db,"UPDATE payments SET status='refunded' WHERE id=?",[$id]);
    expectMetric($delta(forgeAnalytics($db,$config),'revenue')===0.0,'Refund exclusion');
    echo "OK · MySQL totals, date range, mobile downloads, discounted MAD, sandbox and refunds\n";
} finally {
    $db->rollBack();
}
