<?php
declare(strict_types=1);
function studioConfig():array {
    $c=require __DIR__.'/config.example.php';
    if(!in_array(getenv('APP_ENV'),['testing','production'],true) && is_file(__DIR__.'/config.local.php'))$c=array_replace($c,require __DIR__.'/config.local.php');
    foreach($c as $k=>$v){
        $e=getenv($k);
        if($e!==false && !is_array($v))$c[$k]=is_bool($v)?filter_var($e,FILTER_VALIDATE_BOOLEAN):(is_int($v)?(int)$e:$e);
    }
    $c['ready']=getenv('APP_ENV')!=='testing' && $c['AI_ENABLED'] && $c['AI_FREE_TIER_CONFIRMED'] && $c['AI_BUDGET_MAD']===0 &&
      preg_match('/^[A-Za-z0-9._-]{20,200}$/D',$c['GEMINI_API_KEY']) && preg_match('/^gemini-[a-z0-9.-]+$/D',$c['GEMINI_MODEL']);
    return $c;
}
function studioClean(string $s):string {
    $s=preg_replace('~-----BEGIN [^-]*PRIVATE KEY-----.*?(?:-----END [^-]*PRIVATE KEY-----|$)~s','[redacted]',$s);
    return preg_replace([
      '~(?:AIza[\w-]{24,}|gh[pours]_[\w-]{20,}|github_pat_[\w-]{20,}|sk-[\w-]{18,}|eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+|Bearer\s+\S+|AKIA[A-Z0-9]{16})~i',
      '~(?:[\w-]*(?:password|passwd|secret|api[_-]?key|access_token|refresh_token|private_key|authorization|session_id|cookie))["\x27]?\s*[:=]\s*["\x27]?[^\s",;\x27]+~i',
      '~(?<!\d)(?:\d[ -]?){13,19}(?!\d)~'
    ],'[redacted]',$s);
}
function studioJson(mixed $v):string {return json_encode($v,JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);}
function studioId():string {return bin2hex(random_bytes(16));}
