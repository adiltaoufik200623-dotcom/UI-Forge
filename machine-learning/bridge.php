<?php
// Appeler après authentification, validation CSRF et limitation du débit.
function uiForgePredict(string $description): array {
    $offline = getenv('APP_ENV')==='testing' && getenv('FORGE_TEST_OFFLINE')==='1';
    $ch = curl_init($offline?'http://127.0.0.1:1/predict':'http://127.0.0.1:8765/predict');
    curl_setopt_array($ch, [
        CURLOPT_PROXY => '', CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT_MS => 200, CURLOPT_TIMEOUT_MS => 900,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['description'=>$description],JSON_THROW_ON_ERROR)
    ]);
    $raw = curl_exec($ch);
    $status = curl_getinfo($ch,CURLINFO_RESPONSE_CODE);

    if ($status===422) throw new InvalidArgumentException('Précisez votre recherche en français.');
    if ($status!==200 || !is_string($raw)) throw new RuntimeException('Recherche intelligente indisponible.');
    $data = json_decode($raw,true,8,JSON_THROW_ON_ERROR);
    if (count($data['top3']??[])!==3) throw new RuntimeException('Réponse invalide.');
    $seen=[];$last=1;
    foreach($data['top3'] as $t){
        $key=$t['categorie']??'';$score=$t['probabilite']??null;
        if(!in_array($key,['bouton','carte','formulaire','modale','navigation','tableau'],true) ||
           isset($seen[$key]) || !(is_float($score)||is_int($score)) || $score<0 || $score>$last)throw new RuntimeException();
        $seen[$key]=true;$last=$score;
    }
    if(($data['categorie']??null)!==$data['top3'][0]['categorie'] || ($data['version']??'')!==mlVersion())throw new RuntimeException();
    return $data;
}
