<?php
// Offline provider fixtures. This file cannot be served and never opens a Google connection.
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
require 'backend/billing.php';
require 'backend/catalogue.php';
require 'backend/agent/api.php';
function checkAgent(bool $test,string $name):void{
    if(!$test)throw new RuntimeException($name);
}
function reply(array $a,int $status=200):never{throw new DomainException('quota',$status);}
function fail(int $code,string $msg):never{throw new DomainException($msg,$code);}
$config=settings();$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
$c=studioConfig();checkAgent(!$c['ready'],'Testing must be offline');
$db->beginTransaction();
try{
    $uid=createUser($db,'Studio QA',studioId().'@example.invalid','email',null,password_hash(studioId(),PASSWORD_DEFAULT));
    sql($db,'INSERT INTO profiles(user_id,verified_at) VALUES(?,NOW())',[$uid]);
    $_SESSION=['uid'=>$uid,'device'=>studioId()];
    sql($db,"INSERT INTO sessions(id,user_id,device,last_seen,expires_at) VALUES(?,?,'Studio fixture',NOW(),NOW()+INTERVAL 1 HOUR)",[$_SESSION['device'],$uid]);
    $docs=studioCatalog($db);
    checkAgent(count($docs)>=212,'Catalog');
    $rows=studioIndex($db,$docs,$c['EMBEDDING_MODEL'],true);
    checkAgent(count(array_filter(array_column($rows,'embedding')))===count($rows),'Missing vectors');
    foreach($docs as $d)if($d['kind']!=='guide')checkAgent(studioSource($db,$d)!=='','Missing source '.$d['id']);
    checkAgent(!array_filter($docs,fn($d)=>$d['level']==='Premium'),'Commercial catalogue excluded');
    $premium=['id'=>'web:qa-restricted','level'=>'Premium']; $docs[$premium['id']]=$premium;
    try{studioResource($docs,$premium['id'],false);throw new RuntimeException('Denied resource expected');}
    catch(DomainException $e){checkAgent($e->getCode()===403,'Invalid denial');}
    checkAgent(studioResource($docs,$premium['id'],true)===$premium,'Premium');unset($docs[$premium['id']]);
    foreach(['brit page login zwina','تسجيل الدخول','formulaire de connexion','login','navbar responsive','prix abonnement','zzzzzznotaresource927422'] as $q){
        $hits=studioSearch($db,$docs,$q,false);
        foreach($hits as $d)checkAgent(isset($docs[$d['id']])&&$d['level']!=='Premium','RAG permissions');
        if(str_starts_with($q,'zzzz'))checkAgent(!$hits,'Unknown query');
        elseif($q==='navbar responsive')checkAgent(str_contains(strtolower($hits[0]['title']),'nav'),'Navigation ranking');
        elseif($q==='prix abonnement')checkAgent($hits[0]['id']==='guide:pricing','Price ranking');
        else checkAgent(in_array('Minimal login',array_column($hits,'title')),'Login retrieval');
        echo $q.' → '.($hits[0]['title']??'empty')."\n";
    }
    $id='mobile:apex';$changed=$docs;
    $changed[$id]['content'].=' edit';$changed[$id]['version']='edit';
    unset($changed['guide:install']);
    $after=studioIndex($db,$changed,$c['EMBEDDING_MODEL']);
    checkAgent(!isset($after['guide:install#0'])&&$after[$id.'#0']['fingerprint']!==$rows[$id.'#0']['fingerprint']&&$after['web:1#0']['embedding']===$rows['web:1#0']['embedding'],'Index update');
    studioIndex($db,$docs,$c['EMBEDDING_MODEL']);
    $turn=['calls'=>[],'parts'=>[],'tokens'=>0,'text'=>'','buffer'=>''];
    $stream='';$emit=function($e)use(&$stream){$stream.=$e['delta']??'';};
    foreach([['thought'=>true,'text'=>'private'],['text'=>"Bonjour\n"],['text'=>"مرحبا\n"],['text'=>"Hello\n"],['text'=>"Salam, labas?\n"]] as $part)
        studioRecord('data: '.studioJson(['candidates'=>[['content'=>['parts'=>[$part]]]]]),$turn,$emit);
    checkAgent($stream==="Bonjour\nمرحبا\nHello\nSalam, labas?\n",'SSE');
    $payload=['contents'=>[['role'=>'user','parts'=>[['inlineData'=>['mimeType'=>'image/webp','data'=>base64_encode('fixture')]]]]]];
    $refs=[];$step=0;
    $fixture=function($c,$payload,$emit)use(&$step){
        $step++;
        if($step===1){
            checkAgent(isset($payload['contents'][0]['parts'][0]['inlineData']),'Image');
            $call=['name'=>'search_components','args'=>['query'=>'login']];
        }else{
            checkAgent(str_contains(studioJson($payload),'Minimal login'),'Retrieval tool');
            $call=['name'=>'create_project_draft','args'=>['title'=>'Fixture','summary'=>'Conversion test','files'=>[['name'=>'main.dart','content'=>'void main() {}']]]];
        }
        return ['calls'=>[$call],'parts'=>[['functionCall'=>$call,'thoughtSignature'=>'test-only']],'text'=>'','tokens'=>23];
    };
    [$text,$meta,$tokens,$calls]=studioTurn($db,$uid,$config,$c,$payload,['resource'=>'','framework'=>'Flutter'],true,false,$refs,$emit,$fixture);
    checkAgent($meta['draft']['files']['main.dart']==='void main() {}'&&$calls===2&&$tokens===46,'Draft proposal');
    foreach(['exec','admin','make_payment','create_project_draft'] as $name){
        try{
            studioTurn($db,$uid,$config,$c,$payload,[],false,false,$refs,$emit,fn()=>['calls'=>[['name'=>$name]],'text'=>'','tokens'=>0]);
            throw new RuntimeException('Disallowed tool');
        }catch(InvalidArgumentException){}
    }
    checkAgent(!studioProjects($db,$uid),'Automatic write');
    $request=studioId();
    studioReserve($db,$uid,$c,false,$request,1,true);
    checkAgent(studioQuota($db,$uid,$c,false)===['messages'=>3],'Quota');
    foreach([[$request,409],[studioId(),429]] as [$rid,$code]){
        try{studioReserve($db,$uid,$c,false,$rid,1,true);throw new RuntimeException('Expected rejection');}
        catch(DomainException $e){checkAgent($e->getCode()===$code,'Duplicate / parallel');}
    }
    sql($db,"UPDATE ai_usage SET status='failed' WHERE id=?",[$request]);
    checkAgent(studioQuota($db,$uid,$c,false)['messages']===3,'Failed requests');
    for($i=2;$i>=0;$i--){
        $rid=studioId();studioReserve($db,$uid,$c,false,$rid,0,false);
        sql($db,"UPDATE ai_usage SET status='done',created_at=NOW()-INTERVAL 60 DAY WHERE id=?",[$rid]);
        checkAgent(studioQuota($db,$uid,$c,false)['messages']===$i,'Lifetime');
    }
    try{studioReserve($db,$uid,$c,false,studioId(),0,false);throw new RuntimeException('Fourth allowed');}
    catch(DomainException $e){checkAgent($e->getCode()===402,'Fourth');}
    sql($db,'UPDATE profiles SET gift_until=NOW()+INTERVAL 1 DAY WHERE user_id=?',[$uid]);
    checkAgent(entitlement($db,$config)!==null&&studioQuota($db,$uid,$c,true)['messages']===null,'Premium');
    studioReserve($db,$uid,$c,true,studioId(),1,true);
    sql($db,'UPDATE profiles SET gift_until=NOW()-INTERVAL 1 DAY WHERE user_id=?',[$uid]);
    checkAgent(!entitlement($db,$config)&&studioQuota($db,$uid,$c,false)['messages']===0,'Expiration');
    echo "OK lifetime 3-2-1-0, failure, fourth blocked, Premium, expiration\n";
    checkAgent(!str_contains(studioClean('password="sensitive"'),'sensitive'),'Secret redaction');
    echo "OK · actual vector retrieval, source paths, visibility, stale entries, quota, simulated SSE and function calls\n";
}finally{
    $db->rollBack();
    $db->query('SELECT RELEASE_ALL_LOCKS()');
}
