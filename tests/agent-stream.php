<?php
// Exercises the complete orchestrator against a CLI-only fixture on the test schema.
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/store.php';
require 'backend/platform.php';
require 'backend/auth.php';
require 'backend/billing.php';
require 'backend/catalogue.php';
require 'backend/agent/api.php';
$config=settings();$db=database($config);
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);
$uid=createUser($db,'Studio fixture',studioId().'@example.invalid','email',null,password_hash(studioId(),PASSWORD_DEFAULT));
sql($db,'INSERT INTO profiles(user_id,verified_at) VALUES(?,NOW())',[$uid]);
$_SESSION=['uid'=>$uid,'device'=>studioId()];
sql($db,"INSERT INTO sessions(id,user_id,device,last_seen,expires_at) VALUES(?,?,'Studio fixture',NOW(),NOW()+INTERVAL 1 HOUR)",[$_SESSION['device'],$uid]);
$chat=studioId();$request=studioId();$file=studioId();
sql($db,'INSERT INTO ai_conversations(id,user_id,title) VALUES(?,?,?)',[$chat,$uid,'Isolated stream']);
$dir=$config['data'].'/studio-uploads/';
if(!is_dir($dir))mkdir($dir,0700,true);
$image=imagecreatetruecolor(40,40);imagewebp($image,$dir.$file,85);
sql($db,"INSERT INTO ai_attachments(id,user_id,name,mime,bytes) VALUES(?,?,'fixture.webp','image/webp',?)",[$file,$uid,filesize($dir.$file)]);
$limited=($argv[1]??'')==='429';
register_shutdown_function(function()use($limited,$db,$request,$chat,$uid,$dir,$file){
    $r=lookup($db,'SELECT * FROM ai_usage WHERE id=?',[$request]);
    $messages=sql($db,'SELECT * FROM ai_messages WHERE chat=? ORDER BY id',[$chat])->fetchAll();
    $failed=($r['status']??'')!==($limited?'failed':'done')||count($messages)!==($limited?1:2)
        ||$r['code_request']!=1||$r['images']!=1||str_contains(studioJson($messages),'never-send-value');
    if(!$limited&&($r['calls']!=2||!isset(json_decode($messages[1]['meta']??'{}',true)['draft']['files']['App.jsx'])))$failed=true;
    sql($db,'DELETE FROM ai_conversations WHERE user_id=?',[$uid]);@unlink($dir.$file);
    if($failed){fwrite(STDERR,"Fixture failed\n");exit(1);}
    echo "Verified isolated fixture\n";
});
$provider=function($config,$body,$emit)use($limited){
    if($limited)throw new RuntimeException('Simulated rate limit',429);
    if(str_contains(studioJson($body),'never-send-value')||!isset($body['contents'][0]['parts'][0]['inlineData']))throw new LogicException();
    if(count($body['contents'])===1){
        $call=['name'=>'get_current_resource','args'=>[]];
    }else{
        if(!str_contains(studioJson(end($body['contents'])),'Minimal login'))throw new LogicException();
        $call=['name'=>'create_project_draft','args'=>['title'=>'Test','summary'=>'Fixture only','files'=>[
            ['name'=>'App.jsx','content'=>'export default function App(){return <p>Test</p>}']
        ]]];
        $emit(['delta'=>'Fixture only']);
    }
    return ['tokens'=>12,'calls'=>[$call],'parts'=>[['functionCall'=>$call]],'text'=>''];
};
$c=studioConfig();$c['ready']=true;
$a=['text'=>'Convert this sign-in screen. password="never-send-value"','requestId'=>$request,'chat'=>$chat,
    'framework'=>'React','resource'=>'web:3','attachments'=>[$file],'build'=>true];
studioSend($db,$uid,$config,$c,array_filter(studioCatalog($db),fn($r)=>$r['level']==='Free'),$a,false,$dir,$provider);
