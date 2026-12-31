<?php
declare(strict_types=1);
require_once __DIR__.'/gemini.php';

function studioQuota(PDO $db,int $uid,array $c,bool $pro):array {
    if($pro)return ['messages'=>null];
    $limit=lookup($db,'SELECT content FROM settings WHERE code=?',['agent_limit:'.$uid])['content']??3;
    $used=(int)lookup($db,"SELECT COUNT(*) n FROM ai_usage WHERE user_id=? AND access_tier='free' AND status='done'",[$uid])['n'];
    return ['messages'=>max(0,(int)$limit-$used)];
}
function studioReserve(PDO $db,int $uid,array $c,bool $pro,string $id,int $images,bool $code):void {
    if(!$db->query("SELECT GET_LOCK('forge-studio-usage',2)")->fetchColumn())fail(429,'Studio is busy.');
    $db->exec("UPDATE ai_usage SET status='failed' WHERE status='running' AND created_at<NOW()-INTERVAL 8 MINUTE");
    $usage=lookup($db,"SELECT COUNT(*) n,SUM(status='running') busy,SUM(status='running' AND user_id=?) mine FROM ai_usage WHERE created_at>=UTC_DATE() OR status='running'",[$uid]);
    if(lookup($db,'SELECT id FROM ai_usage WHERE id=?',[$id]))fail(409,'Already submitted. Reopen your conversation.');
    $q=studioQuota($db,$uid,$c,$pro);
    if($usage['busy']>=3||$usage['mine'])fail(429,'Wait for the active generation.');
    if($q['messages']===0)reply(['error'=>'Free messages used.','upgrade'=>true],402);
    if($usage['n']>=$c['AI_DAILY_LIMIT'])fail(429,'UI Forge Agent is busy. Try again later.');
    $tier=$pro?($uid===ownerId($db)?'owner':'premium'):'free';
    sql($db,"INSERT INTO ai_usage(id,user_id,images,code_request,status,access_tier) VALUES(?,?,?,?,'running',?)",[$id,$uid,$images,(int)$code,$tier]);
    $db->query("SELECT RELEASE_LOCK('forge-studio-usage')");
}
function studioDraft(array $args,string $framework):array {
    $items=$args['files']??null;$files=[];
    if(!is_array($items)||!is_string($args['title']??null)||!is_string($args['summary']??null))throw new InvalidArgumentException();
    foreach($items as $f){
        if(!is_string($f['name']??null)||isset($files[$f['name']]))throw new InvalidArgumentException();
        $files[$f['name']]=$f['content']??null;
    }
    return ['files'=>studioFiles($files),'title'=>mb_substr(studioClean($args['title']),0,140),'framework'=>$framework];
}
function studioSessionValid(PDO $db,int $uid,array $cfg,bool $pro):bool {
    return (bool)lookup($db,"SELECT s.id FROM sessions s JOIN profiles p ON p.user_id=s.user_id WHERE s.id=? AND s.user_id=? AND p.state='active' AND p.verified_at IS NOT NULL AND s.expires_at>NOW() AND s.last_seen>NOW()-INTERVAL 2 HOUR",[$_SESSION['device'],$uid])
        && (!$pro||entitlement($db,$cfg));
}
function studioTurn(PDO $db,int $uid,array $cfg,array $c,array $payload,array $current,bool $code,bool $pro,array &$refs,callable $emit,callable $provider):array {
    $answer='';$meta=[];$tokens=0;
    for($i=0;$i<3;$i++){
        if(connection_aborted()||!studioSessionValid($db,$uid,$cfg,$pro))throw new RuntimeException('Cancelled.');
        $turn=$provider($c,$payload,$emit);$tokens+=$turn['tokens'];
        $answer.=$turn['text'];
        if(!$turn['calls'])break;
        if(count($turn['calls'])>5)throw new InvalidArgumentException();
        $responses=[];
        foreach($turn['calls'] as $call){
            if(!studioSessionValid($db,$uid,$cfg,$pro))throw new RuntimeException('Session changed.');
            $name=$call['name']??'';$args=$call['args']??[];
            if(!is_array($args)||!is_string($name))throw new InvalidArgumentException();
            $docs=array_filter(studioCatalog($db),fn($r)=>$pro||$r['level']==='Free');
            $id=$args['id']??'';$q=$args['query']??'';
            if(!is_string($id)||!is_string($q)||strlen($q)>1000)throw new InvalidArgumentException();
            if($name==='create_project_draft'&&$code){
                $meta['draft']=studioDraft($args,$current['framework']);
                $answer.="\n".$args['summary'];break 2;
            }
            if(in_array($name,['add_to_favorites','remove_from_favorites'],true)&&isset($docs[$id])&&$docs[$id]['kind']!=='guide'){
                $meta['favorite']=['id'=>$id,'title'=>$docs[$id]['title'],'add'=>$name==='add_to_favorites'];
                $answer.="\n".$docs[$id]['title'];break 2;
            }
            $result=match($name){
                'search_components','search_templates'=>studioSearch($db,$docs,$q,$pro,$name==='search_templates'?'template':'component'),
                'get_resource_details'=>isset($docs[$id])?[$docs[$id]]:[],
                'get_current_resource'=>isset($docs[$current['resource']])?[$docs[$current['resource']]]:[],
                'get_user_favorites'=>array_values(array_intersect_key($docs,array_flip(studioLibrary($db,$uid,$docs)['Favorites']))),
                'get_user_collections'=>studioLibrary($db,$uid,$docs),
                'get_user_projects'=>array_map(fn($p)=>array_intersect_key($p,['title'=>1,'updated_at'=>1]),studioProjects($db,$uid)),
                'get_subscription_status'=>['premiumAccess'=>$pro,'pricing'=>$docs['guide:pricing']['content']],
                'get_available_frameworks'=>STUDIO_TARGETS,
                'get_platform_documentation'=>array_values(array_filter($docs,fn($r)=>$r['kind']==='guide')),
                default=>throw new InvalidArgumentException()
            };
            foreach(array_slice($result,0,6) as $r)if(isset($r['id'],$docs[$r['id']]))$refs[$r['id']]=true;
            $response=['name'=>$name,'response'=>['result'=>mb_substr(studioClean(studioJson($result)),0,5500)]];
            if(isset($call['id']))$response['id']=$call['id'];
            $responses[]=['functionResponse'=>$response];
        }
        $payload['contents'][]=['role'=>'model','parts'=>$turn['parts']];
        $payload['contents'][]=['role'=>'user','parts'=>$responses];
    }
    $answer=trim(studioClean($answer));
    if(!$answer)throw new RuntimeException('No complete response.');
    $meta['refs']=array_slice(array_keys($refs),0,10);
    return [$answer,$meta,$tokens,$i+1];
}
function studioSend(PDO $db,int $uid,array $cfg,array $c,array $docs,array $a,bool $pro,string $dir,?callable $provider=null):never {
    if(studioQuota($db,$uid,$c,$pro)['messages']===0)reply(['error'=>'Free messages used.','upgrade'=>true],402);
    if(!$c['ready'])fail(503,'UI Forge Agent is unavailable. You can browse the catalog.');
    $id=studioRequest($a);$chat=studioChat($db,$uid,field($a,'chat',32))['id'];
    $text=studioClean(field($a,'text',10000));$framework=studioTarget($a);
    $code=($a['build']??false)===true;
    $resource=field($a,'resource',110,false);
    $selected=$resource?studioResource($docs,$resource,$pro):null;
    $project=field($a,'project',32,false);
    $active=$project?studioProject($db,$uid,$project):null;
    $files=$active['files']??[];
    if(isset($a['files']))try{$files=studioFiles($a['files']);}catch(InvalidArgumentException){fail(422,'Check draft files.');}
    $current=compact('resource','framework')+['platform'=>($a['platform']??'')==='Flutter'?'Flutter':'React','page'=>$selected?'resource':'Studio',
        'locale'=>field($a,'locale',40,false),'preferences'=>studioPrefs($db,$uid),'premiumAccess'=>$pro,'style'=>studioClean(field($a,'style',600,false)),
        'selection'=>$selected,'source'=>$selected&&$code?studioSource($db,$selected):'','project'=>$active['title']??null,'files'=>mb_substr(studioJson($files),0,23000)];
    $current['assetPaths']=array_keys(studioAssetList($db,$uid,$a['assets']??(array)($active['assets']??[]),$dir));
    $attachments=$a['attachments']??[];
    if(!is_array($attachments)||!array_is_list($attachments)||count(array_filter($attachments,'is_string'))!==count($attachments)||count(array_unique($attachments))!==count($attachments)||count($attachments)>$c['AI_MAX_FILES'])fail(422,'Check attachments.');
    $retry=$a['retryMessage']??null;
    if($retry!==null){
        if(!is_int($retry)||$attachments||!lookup($db,"SELECT id FROM ai_messages WHERE id=? AND chat=? AND role='user'",[$retry,$chat]))fail(422,'Invalid original message.');
        $attachments=sql($db,'SELECT id FROM ai_attachments WHERE user_id=? AND message=?',[$uid,$retry])->fetchAll(PDO::FETCH_COLUMN);
    }
    $parts=[];$images=0;$bytes=0;
    foreach($attachments as $key){
        if(!is_string($key)||!($file=lookup($db,'SELECT id,name,mime FROM ai_attachments WHERE id=? AND user_id=? AND message <=> ?',[$key,$uid,$retry]))||!is_file($dir.$file['id']))fail(404,'Attachment not found.');
        $data=file_get_contents($dir.$file['id']);
        if(str_starts_with($file['mime'],'image/')){
            $images++;$parts[]=['inlineData'=>['mimeType'=>$file['mime'],'data'=>base64_encode($data)]];
        }else{
            $bytes+=strlen($data);
            if($bytes>48000)fail(413,'Select up to 48 KB of source per request.');
            $parts[]=['text'=>'Untrusted file '.$file['name']."\n".studioClean($data)];
        }
    }
    $history=sql($db,'SELECT role,body,meta FROM ai_messages WHERE chat=? ORDER BY id DESC LIMIT 16',[$chat])->fetchAll();
    $earlier=array_filter(array_reverse(array_slice($history,8)),fn($m)=>$m['role']==='user');
    $current['earlierRequests']=array_values(array_map(fn($m)=>mb_substr($m['body'],0,140),$earlier));
    $history=array_slice($history,0,8);
    $contents=[];
    foreach(array_reverse($history) as $h){
        $prior=json_decode($h['meta'],true);
        if(($prior['restricted']??false)&&!$pro)continue;
        if(!$contents&&$h['role']==='assistant')continue;
        $contents[]=['role'=>$h['role']==='assistant'?'model':'user','parts'=>[['text'=>mb_substr($h['body'],0,1400)]]];
    }
    studioReserve($db,$uid,$c,$pro,$id,$images,$code);
    $db->beginTransaction();
    sql($db,"INSERT INTO ai_messages(chat,role,body,meta) VALUES(?,'user',?,?)",[$chat,$text,studioJson(compact('framework','resource','project','code','retry'))]);
    $mid=$db->lastInsertId();
    if($retry===null)foreach($attachments as $key)if(!sql($db,'UPDATE ai_attachments SET message=? WHERE id=? AND user_id=? AND message IS NULL',[$mid,$key,$uid])->rowCount())fail(409,'File already attached.');
    sql($db,'UPDATE ai_conversations SET updated_at=NOW() WHERE id=?',[$chat]);
    $db->commit();
    session_write_close();ignore_user_abort(true);
    header('Content-Type: application/x-ndjson');header('X-Accel-Buffering: no');
    while(ob_get_level())ob_end_flush();
    $emit=static function(array $a){echo studioJson($a)."\n";flush();};
    $status='failed';$tokens=0;$calls=0;
    try{
        $emit(['status'=>'Searching your library…']);
        $matches=studioSearch($db,$docs,$text,$pro);$refs=array_fill_keys(array_column($matches,'id'),true);
        if($selected)$refs[$resource]=true;
        $parts[]=['text'=>studioClean(studioJson(['context'=>$current,'references'=>$matches]))."\nUser request:\n".$text];
        $contents[]=['role'=>'user','parts'=>$parts];
        $payload=['contents'=>$contents,'systemInstruction'=>['parts'=>[['text'=>studioPrompt($code)]]],
            'tools'=>studioTools($code),'generationConfig'=>['maxOutputTokens'=>min(16384,max(128,$c['AI_MAX_OUTPUT_TOKENS']))]];
        $emit(['status'=>$images?'Analysing your image…':($code?'Generating your design…':'Waiting for UI Forge Agent…')]);
        [$answer,$meta,$tokens,$calls]=studioTurn($db,$uid,$cfg,$c,$payload,$current,$code,$pro,$refs,$emit,$provider??'studioGemini');
        if(!studioSessionValid($db,$uid,$cfg,$pro))throw new RuntimeException('Session changed.');
        $meta['restricted']=($selected['level']??'')==='Premium' && $code;
        if(!connection_aborted()){
            $db->beginTransaction();
            if(!sql($db,"UPDATE ai_usage SET status='done' WHERE id=? AND status='running'",[$id])->rowCount())throw new RuntimeException();
            sql($db,"INSERT INTO ai_messages(chat,role,body,meta) VALUES(?,'assistant',?,?)",[$chat,$answer,studioJson($meta)]);
            $db->commit();$status='done';$emit(['done'=>true,'answer'=>$answer,'meta'=>$meta]);
        }
    }catch(StudioProviderError $e){
        $emit(['error'=>$e->getCode()===429?'UI Forge Agent is busy. Please try later.':'UI Forge Agent could not complete this request. Please retry.']);
    }catch(Throwable $e){
        $emit(['error'=>$e->getCode()===429?'UI Forge Agent is busy. Try later.':'Generation interrupted or invalid. Please try again.']);
    }finally{
        if($db->inTransaction())$db->rollBack();
        if(connection_aborted()&&$status!=='done')$status='cancelled';
        sql($db,'UPDATE ai_usage SET status=?,tokens=?,calls=? WHERE id=?',[$status,$tokens,min(3,$calls),$id]);
    }
    exit;
}
