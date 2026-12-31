<?php
declare(strict_types=1);

use Firebase\JWT\JWT;
use Firebase\JWT\JWK;

const PROVIDERS = [
    'google' => [
        'auth'=>'https://accounts.google.com/o/oauth2/v2/auth',
        'token'=>'https://oauth2.googleapis.com/token',
        'scope'=>'openid email profile',
    ],
    'github' => [
        'auth'=>'https://github.com/login/oauth/authorize',
        'token'=>'https://github.com/login/oauth/access_token',
        'scope'=>'read:user user:email',
    ],
];

function availableProviders(array $config): array
{
    $enabled = [];
    foreach (PROVIDERS as $provider => $details) {
        $service = $config[$provider] ?? [];
        if (empty($service['id']) || empty($service['secret'])) continue;
        $enabled[] = $provider;
    }
    return $enabled;
}

function callbackUri(array $config, string $provider): string
{
    return $config['url'] . '/api/auth/callback/' . $provider;
}

function beginOAuth(array $config, array $input, ?string $device=null): never
{
    $provider = $input['provider'] ?? null;
    if (!in_array($provider, availableProviders($config), true)) {
        fail(503, 'This provider is not configured. Please use your email.');
    }
    $state = bin2hex(random_bytes(32));
    $verifier = bin2hex(random_bytes(32));
    $nonce = bin2hex(random_bytes(32));
    $_SESSION['oauth'] = [
        'state'=>$state, 'verifier'=>$verifier, 'nonce'=>$nonce,
        'provider'=>$provider, 'expires'=>time()+600,
        'link'=>$device===null?($_SESSION['uid']??null):null,
        'mobile'=>$input['mobile']??null,'device'=>$device,
        'item'=>is_string($input['item'] ?? null) && preg_match('/^[a-z0-9-]{1,96}$/D',$input['item']) ? $input['item'] : '',
        'plan'=>($input['plan'] ?? '') === 'premium' ? 'premium' : 'free',
    ];
    $params = [
        'response_type'=>'code', 'client_id'=>$config[$provider]['id'],
        'redirect_uri'=>callbackUri($config, $provider),
        'scope'=>PROVIDERS[$provider]['scope'], 'state'=>$state,
    ];
    if ($provider === 'google') $params['nonce']=$nonce;
    $params['code_challenge'] = rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
    $params['code_challenge_method'] = 'S256';
    $url=PROVIDERS[$provider]['auth'].'?'.http_build_query($params, '', '&', PHP_QUERY_RFC3986);
    if($device!==null){header('Location: '.$url,true,303);exit;}
    reply(['redirect'=>$url]);
}

// Requests go only to the provider endpoints defined here. Tokens stay on the server.
function providerRequest(string $endpoint, array $fields = [], ?string $token = null): array
{
    $ch = curl_init($endpoint);
    $headers = ['Accept: application/json'];
    if ($token !== null) $headers[] = 'Authorization: Bearer '.$token;
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER=>true, CURLOPT_HTTPHEADER=>$headers,
        CURLOPT_USERAGENT=>'UI-Forge/1.0', CURLOPT_CONNECTTIMEOUT=>5, CURLOPT_TIMEOUT=>12,
        CURLOPT_FOLLOWLOCATION=>false, CURLOPT_SSL_VERIFYPEER=>true, CURLOPT_SSL_VERIFYHOST=>2,
    ]);
    if ($fields) curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($fields));
    $body = curl_exec($ch);
    if ($body === false || curl_getinfo($ch, CURLINFO_HTTP_CODE) !== 200) {
        throw new RuntimeException('Provider unavailable');
    }
    $data = json_decode($body, true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($data) || isset($data['error'])) throw new RuntimeException('Request rejected');
    return $data;
}

function providerProfile(string $provider, array $tokens, array $flow, array $config): array
{
    if (empty($tokens['access_token'])) throw new RuntimeException('Missing token');
    $token = $tokens['access_token'];
    if ($provider === 'google') {
        $keys=JWK::parseKeySet(providerRequest('https://www.googleapis.com/oauth2/v3/certs'),'RS256');
        $claims=JWT::decode($tokens['id_token']??'',$keys);
        if(!in_array($claims->iss??'',['https://accounts.google.com','accounts.google.com'],true)
            || ($claims->aud??null)!==$config['google']['id'] || empty($claims->exp) || empty($claims->iat)
            || !hash_equals($flow['nonce'],$claims->nonce??''))throw new RuntimeException('Google identity not verified');
        $user = providerRequest('https://openidconnect.googleapis.com/v1/userinfo', [], $token);
        if(empty($claims->sub)||$claims->sub!==($user['sub']??null))throw new RuntimeException('Google identity mismatch');
        return [$user['sub'] ?? '', $user['name'] ?? '', ($user['email_verified'] ?? false) === true ? ($user['email'] ?? '') : '', $user['picture'] ?? null];
    }
    $user = providerRequest('https://api.github.com/user', [], $token);
    $addresses = providerRequest('https://api.github.com/user/emails', [], $token);
    $email = '';
    foreach ($addresses as $item) {
        if (($item['verified']??false)!==true || !filter_var($item['email']??'', FILTER_VALIDATE_EMAIL))continue;
        if (($item['primary']??false)===true){$email=$item['email'];break;}
    }
    return [(string)($user['id'] ?? ''), $user['name'] ?? $user['login'] ?? '', $email, $user['avatar_url'] ?? null];
}

function callbackError(string $code): never
{
    global $config;
    $secure = isset($config['url']) && str_starts_with($config['url'], 'https://');
    if (session_status() === PHP_SESSION_ACTIVE) {
        setcookie(session_name(), session_id(), [
            'path'=>'/', 'secure'=>$secure, 'httponly'=>true, 'samesite'=>'Lax',
        ]);
    }
    if(($GLOBALS['mobileCallback']??null)==='popup'){header('Location: /mobile/oauth/cancelled',true,303);exit;}
    if(!empty($GLOBALS['mobileCallback'])){header('Location: /mobile/?error='.$code,true,303);exit;}
    header('Location: /?view=login&error='.$code, true, 303);
    exit;
}

function finishOAuth(string $provider, array $params, PDO $db, array $config): never
{
    $flow = $_SESSION['oauth'] ?? null;
    $GLOBALS['mobileCallback']=$flow['mobile']??null;
    if (!$flow || (empty($flow['device']) && $flow['link']!==($_SESSION['uid']??null)) || $flow['provider'] !== $provider || $flow['expires'] < time() ||
        !is_string($params['state'] ?? null) || !hash_equals($flow['state'], $params['state'])
        || !in_array($provider, availableProviders($config), true)) callbackError('expired');
    unset($_SESSION['oauth']);
    if (isset($params['error']) || empty($params['code']) || !is_string($params['code'])) callbackError('cancelled');
    $secret = $config[$provider]['secret'] ?? '';
    $form = [
        'client_id'=>$config[$provider]['id'], 'client_secret'=>$secret,
        'code'=>$params['code'], 'grant_type'=>'authorization_code',
        'redirect_uri'=>callbackUri($config, $provider),
        'code_verifier' => $flow['verifier'],
    ];
    try {
        $tokens = providerRequest(PROVIDERS[$provider]['token'], $form);
        $profile = providerProfile($provider, $tokens, $flow, $config);
        [$sub, $name, $email] = $profile;
        $avatar = $profile[3] ?? null;
        if (!is_string($avatar) || strlen($avatar)>1024 ||
            !preg_match('~^https://(?:lh[0-9]+[.]googleusercontent[.]com|avatars[.]githubusercontent[.]com)/~D',$avatar)) $avatar=null;
        if (!is_string($sub) || $sub === '') callbackError('failed');
    } catch (Throwable $error) {
        callbackError('failed');
    }
    try {
        [$id,$account]=persistIdentity($db,$provider,$sub,$name,$email,$avatar,$flow['link']);
    } catch (Throwable $error) {
        callbackError($error instanceof DomainException || $error->getCode()==='23000' ? 'conflict' : 'failed');
    }
    if(!empty($flow['device'])){
        sql($db,'INSERT INTO profiles(user_id,verified_at) VALUES(?,NOW()) ON DUPLICATE KEY UPDATE verified_at=COALESCE(verified_at,NOW())',[$id]);
        if(!lookup($db,"SELECT user_id FROM profiles WHERE user_id=? AND state='active'",[$id]))callbackError('unavailable');
        mobileComplete($db,$id,$flow);
    }
    setIdentity($id);
    registerSession($db,$id);
    sql($db,'UPDATE profiles SET verified_at=COALESCE(verified_at,NOW()) WHERE user_id=?',[$id]);
    if(!$account)notice($db,$id,$flow['link']?'A new provider was connected.':'Welcome to UI Forge.');
    if(($flow['mobile']??null)==='popup'){header('Location: /mobile/oauth/done',true,303);exit;}
    if(($flow['mobile']??null)==='web'){header('Location: /mobile/?workspace=1',true,303);exit;}
    $next=$flow['plan']==='premium' ? 'checkout' : 'account';
    header('Location: /?view='.$next.'&item='.rawurlencode($flow['item']), true, 303);
    exit;
}

// Only called after the provider response and permanent subject have been validated.
function persistIdentity(PDO $db,string $provider,string $sub,string $name,string $email,?string $avatar,?int $link):array {
    if(!isset(PROVIDERS[$provider])||$sub==='')throw new InvalidArgumentException();
    $key = hash('sha256', $provider.':'.$sub);
    $email = strtolower(trim($email));
    $db->beginTransaction();
    try {
        $account = lookup($db, 'SELECT user_id FROM oauth_accounts WHERE subject_hash=? FOR UPDATE', [$key]);
        if ($account) {
            $id=(int)$account['user_id'];
            if ($link && $link!==$id) throw new DomainException();
            if ($avatar) $db->prepare('UPDATE oauth_accounts SET avatar=? WHERE subject_hash=?')->execute([$avatar,$key]);
        } else {
            if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254) throw new InvalidArgumentException();
            if ($link) {
                $id=$link;
                if (!lookup($db,'SELECT id FROM users WHERE id=? AND email=? FOR UPDATE',[$id,$email])) throw new DomainException();
            } else {
                if (!preg_match('/^[^\p{C}]{1,80}$/uD', trim($name))) $name=explode('@',$email)[0];
                $id=createUser($db, trim($name), $email, $provider, $key, null);
            }
            $db->prepare('INSERT INTO oauth_accounts(provider,subject_hash,user_id,avatar) VALUES (?,?,?,?)')
               ->execute([$provider,$key,$id,$avatar]);
        }
        $db->commit();
        return [$id,(bool)$account];
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        throw $error;
    }
}
