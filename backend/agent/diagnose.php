<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
ini_set('display_errors','0');
require __DIR__.'/config.php';
require __DIR__.'/gemini.php';
$c=studioConfig();
echo 'Clé présente : '.($c['GEMINI_API_KEY']!==''?'oui':'non').PHP_EOL;
echo 'AI_ENABLED : '.($c['AI_ENABLED']?'oui':'non').PHP_EOL;
if(!$c['ready']){echo "Configuration inactive. Aucun appel.\n";exit(2);}
if(($argv[1]??'')!=='--free-only'){echo "Vérifier le niveau gratuit sans facturation avant le test --free-only.\n";exit(2);}
$model=$c['GEMINI_MODEL'];
echo "Modèle $model\n";
try{
    $h=curl_init("https://generativelanguage.googleapis.com/v1beta/models/".$model);
    curl_setopt_array($h,[CURLOPT_HTTPHEADER=>['x-goog-api-key: '.$c['GEMINI_API_KEY']],CURLOPT_TIMEOUT=>15,CURLOPT_RETURNTRANSFER=>true,CURLOPT_FOLLOWLOCATION=>false]);
    $data=(string)curl_exec($h);
    studioProviderStatus(curl_getinfo($h,CURLINFO_RESPONSE_CODE),curl_errno($h),str_contains($data,'API_KEY_INVALID'));
    if(!in_array('generateContent',json_decode($data,true)['supportedGenerationMethods']??[],true))throw new RuntimeException();
    echo "HTTP 200 · modèle disponible\n";
    $im=imagecreatetruecolor(120,90);
    imagefill($im,0,0,imagecolorallocate($im,255,255,255));
    imagefilledrectangle($im,16,19,100,70,imagecolorallocate($im,0,60,230));
    ob_start();imagepng($im);$png=base64_encode(ob_get_clean());
    $requests=['Minimal'=>'Reply with OK only.','Darija'=>'Salam, kifach n9der nsayb navbar responsive? Jawb b darija maghribia b joumla wa7da.', 'Code'=>'Return only one valid HTML button with aria-label and text Save.', 'Image'=>'Describe the shape and its color in 4 English words.'];
    foreach($requests as $name=>$prompt){
        $parts=[['text'=>$prompt]];
        if($name==='Image')$parts[]=['inlineData'=>['mimeType'=>'image/png','data'=>$png]];
        $r=studioGemini($c,['contents'=>[['role'=>'user','parts'=>$parts]],'generationConfig'=>['maxOutputTokens'=>512]],static function(){});
        echo "$name HTTP 200 · ".mb_substr(preg_replace('/[[:cntrl:]]/u',' ',studioClean(str_replace($c['GEMINI_API_KEY'],'[redacted]',$r['text']))),0,240)."\n";
    }
}catch(StudioProviderError $e){echo $e->getMessage().PHP_EOL;exit(1);}
catch(Throwable $e){echo "Réponse inattendue, tests interrompus.\n";exit(1);}
