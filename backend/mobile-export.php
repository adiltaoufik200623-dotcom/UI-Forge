<?php
declare(strict_types=1);

function mobileStyle(mixed $s):array {
    if(!is_array($s))fail(422,'Invalid style.');
    mobileFields($s,['title','accent','radius','dark','font','symbol']);
    $r=$s['radius']??null;
    if(!is_string($s['title']??null)||!preg_match('/^[^\p{C}]{1,80}$/uD',$s['title'])||
       !is_bool($s['dark']??null)||!is_int($s['accent']??null)||$s['accent']<0||$s['accent']>4294967295||
       !in_array($s['font']??null,['Inter','serif','monospace'],true)||
       !in_array($s['symbol']??null,[0,1,2,3,4],true)||
       (!is_int($r)&&!is_float($r))||!is_finite($r)||$r<0||$r>36)fail(422,'Invalid style.');
    return $s;
}
function mobileFile(string $path):string {
    if(!is_file($path)||!is_readable($path))throw new RuntimeException('Missing export asset');
    return file_get_contents($path);
}
function mobileResource(PDO $db,int $uid,string $op,string $id,array $input):never {
    $root=dirname(__DIR__).'/mobile';
    $private=__DIR__.'/examples/mobile';
    $meta=json_decode(mobileFile("$root/server/catalog.json"),true,10,JSON_THROW_ON_ERROR)[$id]??null;
    if(!$meta)fail(404,'Unknown resource.');
    $photos=$meta['photos'];
    $media=$id==='apex'?$private:"$root/assets/photos";
    if($op==='detail'){
        mobileFields($input,['item']);
        reply(['item'=>$meta,'preview'=>$id==='apex'?json_decode(mobileFile("$private/preview.json"),true):null]);
    }
    if($op==='media'){
        mobileFields($input,['item','photo']);
        $pic=$input['photo']??null;
        if(!in_array($pic,$photos,true))fail(404,'Unknown photo.');
        mobileBytes(mobileFile("$media/$pic.webp"),'image/webp');
    }
    mobileFields($input,['item','design']);
    $s=mobileStyle($input['design']??['accent'=>$meta['accent'],'radius'=>$meta['radius'],'dark'=>$meta['dark'],'title'=>$meta['title'],'font'=>'Inter','symbol'=>0]);
    $title=str_replace('$','\$',json_encode($s['title'],JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
    $dark=$s['dark']?'true':'false';
    $look="Look(Color({$s['accent']}), {$s['radius']}, $dark, $title, '{$s['font']}', {$s['symbol']})";
    $assets=$photos?"  assets:\n    - assets/photos/\n":'';
    $files=[
        'lib/main.dart'=><<<DART
import 'kit.dart';
import 'gallery/$id.dart';

void main() {
  const style = $look;
  runApp(MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: ThemeData(fontFamily: style.font),
    home: Scaffold(backgroundColor: style.bg, body: SafeArea(child: Center(
      child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 360),
        child: {$meta['widget']}(look: style)),
    ))),
  ));
}
DART,
        "lib/gallery/$id.dart"=>mobileFile($id==='apex'?"$private/apex.dart":"$root/lib/gallery/$id.dart"),
        'lib/kit.dart'=>mobileFile("$root/lib/kit.dart"),
        'pubspec.yaml'=><<<YAML
name: forge_$id
publish_to: none
environment:
  sdk: '>=3.5.0 <4.0.0'
dependencies:
  flutter:
    sdk: flutter
flutter:
  uses-material-design: true
{$assets}  fonts:
    - family: Lora
      fonts:
        - asset: assets/Lora.ttf
          style: italic
    - family: Inter
      fonts:
        - asset: assets/Inter.ttf
YAML,
        'README.md'=>"# {$meta['title']}\n\nRun flutter create --platforms=android,ios,web . then flutter pub get and flutter run.\nDemo data. Procedural sample artwork.\n"
    ];
    if($op==='source')reply(['files'=>$files]);
    foreach(['Inter.ttf','Inter-LICENSE.txt','Lora.ttf','Lora-LICENSE.txt'] as $name)$files["assets/$name"]=mobileFile("$root/assets/$name");
    foreach($photos as $pic)$files["assets/photos/$pic.webp"]=mobileFile("$media/$pic.webp");
    $file=tempnam(sys_get_temp_dir(),'forge-');
    try{
        $zip=new ZipArchive();
        if($zip->open($file,ZipArchive::OVERWRITE)!==true)throw new RuntimeException();
        foreach($files as $name=>$content)if(!$zip->addFromString("$id/$name",$content))throw new RuntimeException();
        if(!$zip->close())throw new RuntimeException();
        $bytes=mobileFile($file);
    }finally{unlink($file);}
    // Daily output size of server-generated ZIPs. Web exports are assembled in the browser.
    $db->beginTransaction();
    sql($db,"INSERT INTO settings(code,content) VALUES(?,JSON_OBJECT('bytes',CAST(? AS UNSIGNED))) ON DUPLICATE KEY UPDATE content=JSON_SET(content,'$.bytes',CAST(content->>'$.bytes' AS UNSIGNED)+?)",['zip:'.gmdate('Y-m-d'),strlen($bytes),strlen($bytes)]);
    sql($db,'INSERT INTO downloads(user_id,item_id) VALUES(?,?)',[$uid,'mobile:'.$id]);
    $db->commit();
    if(($_SERVER['HTTP_ACCEPT']??'')!=='application/json')header('Content-Disposition: attachment; filename="Forge-'.$id.'.zip"');
    mobileBytes($bytes,'application/zip');
}
function mobileBytes(string $bytes,string $mime):never {
    if(($_SERVER['HTTP_ACCEPT']??'')==='application/json')reply(['bytes'=>base64_encode($bytes)]);
    header('Content-Type: '.$mime);
    header('Content-Length: '.strlen($bytes));
    echo $bytes;exit;
}
