<?php
declare(strict_types=1);
const STUDIO_TARGETS=['React','HTML','Tailwind','Flutter','CSS'];
function studioTarget(array $a):string {
    $value=$a['framework']??'React';
    if(!in_array($value,STUDIO_TARGETS,true))fail(422,'Unknown framework.');
    return $value;
}
function studioFilename(string $file):bool {
    return strlen($file)<=96 && preg_match('~^(?:[a-zA-Z0-9_-]{1,30}/){0,4}[a-zA-Z0-9_][a-zA-Z0-9_ .-]*\.(txt|css|html|jsx?|tsx?|json|dart)$~iD',$file)
        && !preg_match('~(?:\.\.|(?:^|/)(?:credentials|secrets?|config|settings|package(?:-lock)?|tsconfig|composer|id_rsa|auth|tokens?|service[_-]?account)\.)~i',$file);
}
function studioFiles(mixed $input):array {
    if(!is_array($input)||!count($input)||count($input)>16)throw new InvalidArgumentException();
    $files=[];$size=0;
    foreach($input as $name=>$value){
        if(!is_string($name)||!studioFilename($name)||!is_string($value)||str_contains($value,"\0")||($size+=strlen($value))>260000)
            throw new InvalidArgumentException();
        $files[$name]=studioClean($value);
    }
    if(count($files)!==count(array_unique(array_map('strtolower',array_keys($files)))))throw new InvalidArgumentException();
    return $files;
}
function studioUpload(PDO $db,int $uid,string $dir,array $a):never {
    limitAttempts($db,"studio-upload:$uid",32);
    $name=field($a,'name',96);
    if(!preg_match('/^[\pL\pN_][\pL\pN_ .()-]+$/uD',$name)||str_contains($name,'..'))fail(422,'Rename this file.');
    $data=base64_decode(field($a,'data',7000000),true);
    if(!$data||strlen($data)>5242880)fail(413,'Limit each file to 5 MB.');
    $ext=strtolower(pathinfo($name,PATHINFO_EXTENSION));
    $mime=(new finfo(FILEINFO_MIME_TYPE))->buffer($data);
    if(in_array($ext,['png','jpg','jpeg','webp'],true)){
        $info=@getimagesizefromstring($data);
        if(!$info||$mime!=='image/'.($ext==='jpg'?'jpeg':$ext)||$info['mime']!==$mime||$info[0]*$info[1]>12000000||max($info[0],$info[1])>10000)
            fail(422,'Invalid image or above 12 megapixels.');
        $image=@imagecreatefromstring($data);
        if(!$image)fail(422,'Unreadable image.');
        $scale=min(1,1800/max($info[0],$info[1]));
        $res=imagescale($image,max(1,(int)($info[0]*$scale)),max(1,(int)($info[1]*$scale)));
        ob_start();imagewebp($res,null,85);$data=ob_get_clean();
        if(!$data)fail(422,'Image encoding failed.');
        $mime='image/webp';$name=pathinfo($name,PATHINFO_FILENAME).'.webp';
    }else{
        if(!studioFilename($name)||strlen($data)>130000||!mb_check_encoding($data,'UTF-8')||
          preg_match('/[\x00-\x08\x0b\x0e-\x1f]/',$data)||(!str_starts_with($mime,'text/')&&!in_array($mime,['application/json','application/javascript','application/xml'])))
            fail(422,'Use a supported UTF-8 source file (130 KB max).');
        $mime='text/plain';$data=studioClean($data);
    }
    foreach(sql($db,'SELECT id FROM ai_attachments WHERE user_id=? AND message IS NULL AND created_at<NOW()-INTERVAL 24 HOUR',[$uid]) as $old){
        if(sql($db,'DELETE FROM ai_attachments WHERE user_id=? AND id=? AND message IS NULL',[$uid,$old['id']])->rowCount())@unlink($dir.$old['id']);
    }
    if(lookup($db,'SELECT SUM(bytes) n FROM ai_attachments WHERE user_id=?',[$uid])['n']+strlen($data)>100000000)fail(413,'Storage limit reached. Remove old chats.');
    if(!is_dir($dir)&&!mkdir($dir,0700,true)&&!is_dir($dir))fail(503,'Storage unavailable.');
    $id=studioId();
    if(file_put_contents($dir.$id,$data,LOCK_EX)!==strlen($data))fail(503,'Storage unavailable.');
    sql($db,'INSERT INTO ai_attachments(id,user_id,name,mime,bytes) VALUES(?,?,?,?,?)',[$id,$uid,$name,$mime,strlen($data)]);
    reply(compact('id','name','mime'));
}
function studioAsset(PDO $db,int $uid,string $id):?array {
    return lookup($db,"SELECT a.id,a.name,a.bytes,'image/webp' AS mime FROM ai_assets a JOIN ai_projects p ON p.id=a.project WHERE p.user_id=? AND a.id=?",[$uid,$id]);
}
function studioAssetList(PDO $db,int $uid,mixed $assets,string $dir):array {
    if(!is_array($assets)||count($assets)>4)fail(422,'Up to four project images.');
    $result=[];
    foreach($assets as $name=>$key){
        if(!is_string($name)||!preg_match('~^assets/[a-zA-Z0-9_-]{1,60}\.webp$~D',$name)||!is_string($key))fail(422,'Use an assets/name.webp path.');
        $row=studioAsset($db,$uid,$key)??lookup($db,"SELECT id,bytes FROM ai_attachments WHERE id=? AND user_id=? AND mime='image/webp'",[$key,$uid]);
        if(!$row||!is_file($dir.$row['id']))fail(404,'Private image not found.');
        $result[$name]=$row;
    }
    return $result;
}
function studioProject(PDO $db,int $uid,string $id,int $rev=0):array {
    $p=lookup($db,'SELECT id,title,chat,desktop,revision,framework,files FROM ai_projects p JOIN ai_versions v ON v.project=p.id WHERE p.user_id=? AND p.id=? AND (?=0 OR v.revision=?) ORDER BY revision DESC LIMIT 1',[$uid,$id,$rev,$rev]);
    if(!$p)fail(404,'Project not found.');
    $p['files']=json_decode($p['files'],true);
    $p['assets']=(object)sql($db,'SELECT name,id FROM ai_assets WHERE project=? AND revision=?',[$p['id'],$p['revision']])->fetchAll(PDO::FETCH_KEY_PAIR);
    return $p;
}
function studioSave(PDO $db,int $uid,array $a,string $dir):never {
    $request=studioRequest($a);
    $id=field($a,'project',32,false);
    $chat=field($a,'chat',32,false);
    $title=studioClean(field($a,'title',140));
    $framework=studioTarget($a);
    try{$files=studioFiles($a['files']??null);}catch(InvalidArgumentException){fail(422,'Check file paths, extensions and project size.');}
    $db->beginTransaction();
    lookup($db,'SELECT id FROM users WHERE id=? FOR UPDATE',[$uid]);
    $prior=lookup($db,'SELECT p.id,revision FROM ai_versions v JOIN ai_projects p ON p.id=v.project WHERE request_id=? AND user_id=?',[$request,$uid]);
    if($prior){$db->commit();reply(studioProject($db,$uid,$prior['id'],(int)$prior['revision']));}
    $linked=[];
    $assets=studioAssetList($db,$uid,$a['assets']??($id?(array)studioProject($db,$uid,$id)['assets']:[]),$dir);
    if($assets){
        $storage=lookup($db,'SELECT SUM(a.bytes) n FROM ai_assets a JOIN ai_projects p ON p.id=a.project WHERE p.user_id=?',[$uid]);
        if($storage['n']+array_sum(array_column($assets,'bytes'))>250000000)fail(413,'Private project image allowance exceeded.');
    }
    if($chat)studioChat($db,$uid,$chat);
    $desktop=($a['desktop']??false)===true?1:0;
    if(!$id){
        $id=studioId();$rev=1;
        sql($db,'INSERT INTO ai_projects(id,user_id,chat,title,desktop) VALUES(?,?,?,?,?)',[$id,$uid,$chat?:null,$title,$desktop]);
    }else{
        $p=studioProject($db,$uid,$id);
        if((int)$p['revision']!==($a['base']??null))fail(409,'A newer version exists. Reopen the project or save a copy.');
        $rev=$p['revision']+1;
        sql($db,'UPDATE ai_projects SET title=?,chat=COALESCE(?,chat),desktop=GREATEST(desktop,?),updated_at=NOW() WHERE id=? AND user_id=?',[$title,$chat?:null,$desktop,$id,$uid]);
    }
    sql($db,'INSERT INTO ai_versions(project,revision,framework,files,request_id) VALUES(?,?,?,?,?)',[$id,$rev,$framework,studioJson($files),$request]);
    try{
        foreach($assets as $name=>$asset){
            $key=studioId();
            if(!link($dir.$asset['id'],$dir.$key))throw new RuntimeException('Image storage unavailable');
            $linked[]=$dir.$key;
            sql($db,'INSERT INTO ai_assets(id,project,revision,name,bytes) VALUES(?,?,?,?,?)',[$key,$id,$rev,$name,$asset['bytes']]);
        }
        $db->commit();
    }catch(Throwable $e){
        foreach($linked as $path)@unlink($path);
        if($db->inTransaction())$db->rollBack();
        throw $e;
    }
    reply(studioProject($db,$uid,$id));
}
function studioZip(array $p,bool $json,string $dir):never {
    $tmp=tempnam(sys_get_temp_dir(),'forge');
    $zip=new ZipArchive();
    if($zip->open($tmp,ZipArchive::OVERWRITE)!==true)fail(503,'ZIP unavailable.');
    foreach(studioFiles($p['files']) as $path=>$content)$zip->addFromString($path,$content);
    foreach($p['assets'] as $name=>$key)$zip->addFile($dir.$key,$name);
    $zip->addFromString('UI-FORGE.md',"# ".$p['title']."\n".$p['framework']." · v".$p['revision']."\nReview generated source before use. No packages installed.\n".match($p['framework']){
        'HTML'=>'Open index.html locally after review.',
        'Flutter'=>'Copy Dart sources to lib/ of your Flutter app. preview.json is an approximate preview.',
        'React','Tailwind'=>'Import the JSX entry in a React app. Include styles and any required Tailwind configuration.',
        default=>'Import the stylesheet in your project.'
    });
    $zip->close();$data=file_get_contents($tmp);unlink($tmp);
    if($json)reply(['data'=>base64_encode($data)]);
    header('Content-Type: application/zip');header('Content-Disposition: attachment; filename="studio-v'.$p['revision'].'.zip"');
    echo $data;exit;
}
