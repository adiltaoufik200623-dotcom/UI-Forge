<?php
declare(strict_types=1);
require_once __DIR__.'/config.php';

function studioCatalog(PDO $db):array {
    $docs=[];
    $add=function($id,$title,$kind,$category,$framework,$level,$body,$url)use(&$docs){
        $content=studioClean(trim("$title · $category · $framework · $kind · $level. ".strip_tags((string)$body)));
        $docs[$id]=compact('id','title','kind','category','framework','level','url','content')+['version'=>substr(hash('sha256',$content),0,16)];
    };
    foreach($db->query("SELECT * FROM (".catalogSql().") x WHERE status='published' AND archived=0") as $r){
        if($r['premium'])continue; // No commercial sources in the public edition.
        $id=$r['id'];$m=json_decode($r['metadata']?:'{}',true)?:[];
        $add('web:'.$id,$r['name'],$r['format']==='component'?'component':'template',$r['category'],
          $r['format']==='3d'?'React 3D':'React',$r['premium']?'Premium':'Free',
          implode(' ',array_filter([$r['summary'],$m['tags']??'',$m['technologies']??''],'is_string')),'/?view=library&focus='.rawurlencode((string)$id));
    }
    $meta=json_decode(file_get_contents(dirname(__DIR__,2).'/mobile/server/catalog.json'),true);
    foreach($db->query('SELECT * FROM mobile_catalog WHERE visible=1') as $r){
        if($r['premium'])continue; // No commercial sources in the public edition.
        $id=$r['id'];
        $add('mobile:'.$id,$r['title'],$r['kind'],$r['category'],'Flutter Dart','Free',
          str_replace('_',' ',$id).' '.($meta[$id]['action']??'').'. Customize in Mobile, save a design and send to desktop.',
          '/mobile/?workspace=1&item='.rawurlencode($id));
        $pic=$meta[$id]['photos'][0]??'';
        if(preg_match('/^[a-z0-9_-]+$/D',$pic)&&is_file(dirname(__DIR__,2)."/mobile/assets/thumbs/$pic.webp"))
            $docs['mobile:'.$id]['thumbnail']="/mobile/assets/assets/thumbs/$pic.webp";
    }
    $amount=planPrice($db);
    foreach([
      'pricing'=>['Free & Premium',"Premium costs $amount MAD for 30 days with manual renewal. Free includes all published mobile templates and components for verified users. Prix abonnement tarif اشتراك الثمن taman.",'/?view=checkout'],
      'library'=>['Catalog','Explore React components, web and 3D templates. Filter by category, preview, bookmark and open source or download ZIP when authorized.','/?view=library'],
      'workspace'=>['Workspace','In Mobile, open a resource to personalize its colors, corners and title. Save favorites and collections. Send to Desktop adds a design to the web library. Studio projects and their versions are accessible under My Projects.','/?view=library&mobile=1'],
      'install'=>['Install resources','Extract the downloaded ZIP and inspect its README and dependencies first. For Flutter projects use flutter pub get then flutter run. React components require a React app and their declared dependencies.','/faq'],
      'studio'=>['UI Forge Agent','Studio accepts screenshots, code and prompts. Select a target, attach authorized content, review proposals before saving. Preview is restricted and Flutter previews are approximate. Chat history and projects sync across devices.','/studio']
    ] as $id=>[$title,$body,$url])$add('guide:'.$id,$title,'guide','UI Forge','Web & mobile','Free',$body,$url);
    return $docs;
}
function studioVectors(array $texts,string $model):array {
    $token=getenv('HOME').'/.local/share/ui-forge/vectors/token';
    if(!is_readable($token))return [];
    $ch=curl_init('http://127.0.0.1:8766/embed');
    curl_setopt_array($ch,[CURLOPT_PROXY=>'',CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT_MS=>250,CURLOPT_TIMEOUT=>10,
        CURLOPT_HTTPHEADER=>['Content-Type: application/json','X-Studio: '.trim(file_get_contents($token))],CURLOPT_POSTFIELDS=>studioJson($texts)]);
    $result=json_decode((string)curl_exec($ch),true);
    if(($result['model']??'')!==$model||count($result['vectors']??[])!==count($texts))return [];
    foreach($result['vectors'] as $v)if(count($v)!==384)return [];
    return $result['vectors'];
}
function studioIndex(PDO $db,array $docs,string $model,bool $full=false):array {
    $pending=[];$chunks=[];$known=[];
    foreach($db->query('SELECT * FROM ai_chunks') as $row)$known[$row['resource'].'#'.$row['part']]=$row;
    foreach($docs as $id=>$doc){
        $body=mb_substr($doc['content'],0,4000);
        for($offset=0,$i=0;$offset<mb_strlen($body);$offset+=330,$i++){
            $chunk=mb_substr($body,$offset,420);
            $hash=hash('sha256',$model.'|'.$doc['version'].'|'.$chunk);$key="$id#$i";
            $entry=$known[$key]??null;unset($known[$key]);
            if(!$entry || $entry['fingerprint']!==$hash){
                sql($db,'INSERT INTO ai_chunks(resource,part,fingerprint,model,body,embedding) VALUES(?,?,?,?,?,NULL) ON DUPLICATE KEY UPDATE fingerprint=?,model=?,body=?,embedding=NULL',[$id,$i,$hash,$model,$chunk,$hash,$model,$chunk]);
                $entry=['resource'=>$id,'part'=>$i,'fingerprint'=>$hash,'body'=>$chunk,'embedding'=>null];
            }
            $chunks[$key]=$entry;
            if(!$entry['embedding'])$pending[$key]=$chunk;
            if($offset+420>=mb_strlen($body))break;
        }
    }
    foreach($known as $old)sql($db,'DELETE FROM ai_chunks WHERE resource=? AND part=?',[$old['resource'],$old['part']]);
    foreach(array_chunk($pending,10,true) as $batch){
        $vectors=studioVectors(array_values($batch),$model);
        if(!$vectors)break;
        foreach(array_keys($batch) as $i=>$key){
            $v=pack('g*',...$vectors[$i]);$row=$chunks[$key];$chunks[$key]['embedding']=$v;
            sql($db,'UPDATE ai_chunks SET embedding=? WHERE resource=? AND part=? AND fingerprint=?',[$v,$row['resource'],$row['part'],$row['fingerprint']]);
        }
        if(!$full)break;
    }
    return $chunks;
}
function studioTerms(string $q):array {
    $q=mb_strtolower($q);
    $q=strtr($q,['connexion'=>'login sign in','تسجيل الدخول'=>'login sign in','سعر'=>'price','بطاقة'=>'card','boutique'=>'shop store','navbar'=>'navigation','navigation bar'=>'navigation','bouton'=>'button','سلة'=>'cart','prix'=>'pricing','paiement'=>'payment','formulaire'=>'form','هاتف'=>'mobile','carte'=>'card','شريط التنقل'=>'navigation']);
    return array_unique(preg_split('/[^\pL\pN]+/u',$q,-1,PREG_SPLIT_NO_EMPTY));
}
function studioSearch(PDO $db,array $docs,string $q,bool $premium,string $kind=''):array {
    $model=studioConfig()['EMBEDDING_MODEL'];$chunks=studioIndex($db,studioCatalog($db),$model);
    $terms=array_filter(studioTerms($q),fn($s)=>mb_strlen($s)>2&&!in_array($s,['the','une','des','and','for','les','pour','with','liya','brit','sayb','make','create','please','veux','page','zwina','had','dial','code']));
    $vector=studioVectors([mb_substr($q,0,500)],$model)[0]??[];$scores=[];
    foreach($chunks as $row){
        $id=$row['resource'];$d=$docs[$id]??null;if(!$d)continue;
        if((!$premium&&$d['level']==='Premium')||($kind&&$d['kind']!==$kind))continue;
        $words=studioTerms($row['body']);$hits=count(array_intersect($terms,$words));
        $semantic=0;
        if($vector&&$row['embedding']){
            foreach(unpack('g*',$row['embedding']) as $i=>$v)$semantic+=$v*$vector[$i-1];
        }
        if(!$hits && $semantic<.41)continue;
        $score=$semantic+.7*$hits/max(1,count($terms))+.7*count(array_intersect($terms,studioTerms($d['title'])));
        if(mb_strtolower($d['title'])===mb_strtolower(trim($q)))$score+=3;
        $scores[$id]=max($scores[$id]??0,$score);
    }
    arsort($scores);
    return array_map(fn($id)=>$docs[$id],array_slice(array_keys($scores),0,6));
}
function studioResource(array $docs,string $id,bool $premium):array {
    if(!isset($docs[$id])||(!$premium&&$docs[$id]['level']==='Premium'))fail(403,'Resource unavailable.');
    return $docs[$id];
}
// Only an explicitly selected resource can contribute code. No model-supplied paths.
function studioSource(PDO $db,array $resource):string {
    [$type,$id]=explode(':',$resource['id'],2);
    $base=dirname(__DIR__,2);
    if($type==='mobile'&&preg_match('/^[a-z0-9_]+$/D',$id))
        $file=$id==='apex'?__DIR__.'/../examples/mobile/apex.dart':"$base/mobile/lib/gallery/$id.dart";
    elseif($type==='web'){
        $table=$resource['kind']==='component'?'components':'templates';
        $r=lookup($db,"SELECT source_path,metadata FROM $table WHERE id=?",[$id]);
        $path=$r['source_path']??'';
        if($path==='catalog.js'&&ctype_digit($id)){
            $store=__DIR__.'/../var/studio/snippets.json';
            return is_readable($store)?studioClean(json_decode(file_get_contents($store),true)[(int)$id]??''):'';
        }
        if($path==='managed')return studioClean(mb_substr(studioJson(json_decode($r['metadata'],true)['files']??[]),0,12000));
        if(!preg_match('~^(?:Intro\.jsx|home/Dashboard\.jsx|blocks/[a-z0-9-]+\.jsx|(?:templates|websites)/[a-z0-9-]+/App\.jsx)$~D',$path))return '';
        $root=$resource['level']==='Premium'?"$base/backend/premium":"$base/frontend";
        $file="$root/$path";
        if(!is_file($file)&&$resource['level']==='Premium')$file="$base/frontend/$path";
    }else return '';
    return is_file($file)?studioClean(mb_substr(file_get_contents($file),0,12000)):'';
}
