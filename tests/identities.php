<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';require 'backend/platform.php';require 'backend/oauth.php';
$config=settings();$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
foreach(['github','google'] as $provider){
    $sub=bin2hex(random_bytes(12));$email=$sub.'@example.invalid';
    [$id,$exists]=persistIdentity($db,$provider,$sub,'Initial name',$email,null,null);
    [$next,$known]=persistIdentity($db,$provider,$sub,'','',null,null);
    if($id!==$next||$exists||!$known||lookup($db,'SELECT name FROM users WHERE id=?',[$id])['name']!=='Initial name')exit(1);
    try{persistIdentity($db,$provider,$sub.'2','Other',$email,null,null);exit(1);}catch(DomainException){}
    try{persistIdentity($db,$provider,$sub.'3','Other','',null,null);exit(1);}catch(InvalidArgumentException){}
}
$cfg=['google'=>['id'=>'mock','secret'=>'mock'],'apple'=>['id'=>'mock','secret'=>'mock'],'url'=>'http://127.0.0.1:3097'];
if(availableProviders($cfg)!==['google'])exit(1);
try{persistIdentity($db,'apple','removed-sub','Removed','removed@example.invalid',null,null);exit(1);}catch(InvalidArgumentException){}
echo "OK · simulated Google/GitHub persistence, Apple removed, repeat sign-in without email, duplicate and unverified email rejected\n";
