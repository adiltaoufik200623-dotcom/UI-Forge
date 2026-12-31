<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
$config=settings();$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
$id=ownerId($db);
if(!$id||!lookup($db,"SELECT id FROM users WHERE id=? AND email='owner@example.invalid'",[$id]))exit(1);
$child=proc_open([PHP_BINARY,'backend/owner.php',(string)$id,'--rotate','--qr'],[['pipe','r'],['pipe','w'],STDERR],$io);
$qr=trim(explode('browser: ',fgets($io[1]))[1]??'');
if(!is_file($qr)||!str_contains(file_get_contents($qr),'<svg')||(fileperms($qr)&0077))exit(1);
fwrite($io[0],"invalid\n");fclose($io[0]);
$result=stream_get_contents($io[1]);fclose($io[1]);proc_close($child);
if(is_file($qr)||!str_contains($result,'Not activated'))exit(1);
echo "OK · private QR SVG, invalid enrollment denied and temporary file removed\n";
