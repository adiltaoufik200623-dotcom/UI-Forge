<?php
declare(strict_types=1);
function siteSettings(PDO $db):array {
    if(!mysqlMode($db))return [];
    return json_decode(lookup($db,"SELECT content FROM settings WHERE code='public'",[])['content']??'{}',true);
}
function catalogSql():string {
    return "SELECT r.*, COALESCE(JSON_UNQUOTE(JSON_EXTRACT(r.metadata,'$.status')),'published') AS status,
        COALESCE(c.archived,0) AS archived,COALESCE(c.position,0) AS position
        FROM (SELECT id,name,category,summary,premium,format,metadata FROM templates UNION ALL
        SELECT id,name,category,summary,premium,'component',metadata FROM components) r
        LEFT JOIN category_options c ON r.category=c.category";
}
function catalogRows(PDO $db):array {
    $rows=$db->query("SELECT id,name,category,summary,premium,format,position,metadata->>'$.managed' AS managed,
        metadata->>'$.tags' AS tags, metadata->>'$.cover' AS cover, metadata->>'$.featured' AS featured FROM (".catalogSql().") x
        WHERE status='published' AND archived=0 ORDER BY featured DESC,position,name")->fetchAll();
    $featured=array_map('trim',explode(',',siteSettings($db)['featured']??''));
    foreach($rows as &$row){
        $row['featured']=$row['featured']==='true'||in_array($row['id'],$featured,true);
        $row['managed']=$row['managed']==='true';
        $row['cover']=!empty($row['cover'])?'/api/resource/cover?id='.rawurlencode($row['id']):null;
    }
    return $rows;
}
function itemRow(PDO $db,string $id):?array {
    return lookup($db,'SELECT * FROM ('.catalogSql().') x WHERE id=?',[$id]);
}
function uploadFile(array $file,bool $cover):string {
    global $config;
    $folder=$config['data'].'/objects';
    if(!is_dir($folder))mkdir($folder,0700,true);
    $key=bin2hex(random_bytes(24));
    if($cover){
        if(!file_put_contents("$folder/$key",imageBytes($file)))throw new RuntimeException();
    }else{
        if(($file['error']??1)!==UPLOAD_ERR_OK || $file['size']>16*1024*1024 || !is_uploaded_file($file['tmp_name']) || strtolower(pathinfo($file['name'],PATHINFO_EXTENSION))!=='zip')fail(422,'Upload a ZIP under 16 MB.');
        $z=new ZipArchive();
        if($z->open($file['tmp_name'],ZipArchive::CHECKCONS)!==true||$z->numFiles>500)fail(422,'Invalid ZIP.');
        $size=0;
        for($i=0;$i<$z->numFiles;$i++){
            $f=$z->statIndex($i);
            if(!$f||$f['size']<0)fail(422,'Invalid ZIP.');
            $size+=$f['size'];
            $name=str_replace('\\','/',$f['name']);
            $z->getExternalAttributesIndex($i,$opsys,$attr);
            if($size>67108864||(($attr>>16)&0170000)===0120000||str_contains($name,"\0")||str_contains($name,'..')||str_starts_with($name,'/')||str_contains($name,':')||
              (!str_ends_with($name,'/')&&!preg_match('/\.(jsx?|tsx?|css|html|json|webp|png|jpe?g|md|txt|woff2|glb)$/iD',$name)))fail(422,'Unsupported archive contents.');
        }
        $z->close();
        if(!move_uploaded_file($file['tmp_name'],"$folder/$key"))throw new RuntimeException();
    }
    return $key;
}
function resourceGet(PDO $db,array $config,string $action):never {
    $row=itemRow($db,field($_GET,'id',96));
    if(!$row || (($row['status']!=='published'||$row['archived'])&&!adminAccess($db,$config)))fail(404,'Unavailable.');
    $meta=json_decode($row['metadata'],true);
    if($action!=='cover' && $row['premium']&&!entitlement($db,$config))fail(isset($_SESSION['uid'])?403:401,'Premium required.');
    if($action==='source')reply(['files'=>$meta['files']??[],'archive'=>!empty($meta['archive'])]);
    $key=$meta[$action]??'';
    if(!in_array($action,['cover','archive'],true)||!is_string($key)||!preg_match('/^[a-f0-9]{48}$/D',$key))fail(404,'Missing file.');
    $path=$config['data'].'/objects/'.$key;
    if(!is_file($path))fail(404,'Missing file.');
    if($action==='archive'){
        header('Content-Disposition: attachment; filename="UI-Forge.zip"');
        header('Content-Type: application/zip');
    }else header('Content-Type: image/webp');
    header('Content-Length: '.filesize($path));
    readfile($path);exit;
}
function resourceSave(PDO $db,array $a):array {
    $format=field($a,'format',10);
    if(!in_array($format,['2d','3d','component'],true))fail(422,'Invalid format.');
    $table=$format==='component'?'components':'templates';
    $id=field($a,'id',96,false)?:'custom-'.bin2hex(random_bytes(8));
    $old=itemRow($db,$id);
    if((!$old&&!preg_match('/^custom-[a-z0-9-]{1,70}$/D',$id))||($old&&$old['format']!==$format))fail(422,'Invalid resource.');
    $meta=json_decode($old['metadata']??'{"managed":true}',true);
    $managed=!empty($meta['managed']);
    $premium=(int)!empty($a['premium']);
    $warning=null;
    if(!$managed){
        $orig=(int)($meta['orig_premium']??$old['premium']);
        $meta['orig_premium']=$orig;
        $meta['tier_rebuild_required']=($premium!==$orig);
        if($meta['tier_rebuild_required']){
            $warning=$premium
                ?'Premium flag saved. Move this bundled item into backend/premium and run npm run build to remove its source from the public bundle.'
                :'Free flag saved. Move this bundled item from backend/premium into frontend/templates and run npm run build to publish its source.';
        }
    }
    $category=field($a,'category',100);
    if(!lookup($db,'SELECT name FROM categories WHERE name=?',[$category]))fail(422,'Create the category first.');
    $status=field($a,'status',15);
    if(!in_array($status,['draft','published','archived','deleted'],true))fail(422,'Invalid status.');
    if($status==='deleted'&&($a['confirm']??'')!==$id)fail(422,'Confirm the resource ID.');
    $meta['status']=$status;$meta['featured']=!empty($a['featured']);
    foreach(['tags','technologies'] as $key)$meta[$key]=field($a,$key,400,false);
    if($managed){
        $files=$a['files']??[];
        if(!is_array($files))fail(422,'Invalid files.');
        foreach(['Component.jsx','index.html','style.css','script.js','Prompt.txt','dependencies.json'] as $file){
            $value=$files[$file]??'';
            if(!is_string($value)||strlen($value)>200000)fail(422,'Source too large.');
            if($value!=='')$meta['files'][$file]=$value;else unset($meta['files'][$file]);
        }
        foreach(['cover','archive'] as $key)if(isset($_FILES[$key]) && $_FILES[$key]['error']!==UPLOAD_ERR_NO_FILE)$meta[$key]=uploadFile($_FILES[$key],$key==='cover');
        if($status==='published' && empty($meta['files']) && empty($meta['archive']))fail(422,'Add a source file or ZIP before publishing.');
    }
    $name=field($a,'name',160);$summary=field($a,'summary',2000,false);
    $json=json_encode($meta,JSON_THROW_ON_ERROR);
    $db->beginTransaction();
    if($old)sql($db,"UPDATE $table SET name=?,category=?,summary=?,premium=?,metadata=? WHERE id=?",[$name,$category,$summary,$premium,$json,$id]);
    elseif($table==='templates')sql($db,"INSERT INTO templates(id,name,category,summary,format,premium,source_path,cover_path,metadata) VALUES(?,?,?,?,?,?,'managed','managed',?)",[$id,$name,$category,$summary,$format,$premium,$json]);
    else sql($db,"INSERT INTO components(id,name,category,summary,premium,source_path,metadata) VALUES(?,?,?,?,?,'managed',?)",[$id,$name,$category,$summary,$premium,$json]);
    $rev=(int)sql($db,'SELECT MAX(revision) FROM resource_files WHERE item_id=?',[$id])->fetchColumn()+1;
    sql($db,'INSERT INTO resource_files(item_id,revision,data) VALUES(?,?,?)',[$id,$rev,json_encode(compact('name','category','summary','format','premium','meta'))]);
    $db->commit();return [$id,$warning];
}
