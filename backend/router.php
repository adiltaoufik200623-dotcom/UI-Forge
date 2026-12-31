<?php
declare(strict_types=1);

ini_set('display_errors','0');
umask(0077);
set_exception_handler(static function(Throwable $e):void {
    error_log('UI Forge: '.get_class($e).' in '.basename($e->getFile()).' line '.$e->getLine());
    errorPage(500,'Service temporarily unavailable');
});
if(getenv('APP_ENV')==='testing')header('X-Forge-Test: isolated');
require __DIR__.'/store.php';
require __DIR__.'/platform.php';
require __DIR__.'/catalogue.php';
require __DIR__.'/public.php';
require __DIR__.'/mobile.php';
require __DIR__.'/mobile-oauth.php';
function errorPage(int $code,string $msg):never {
    http_response_code($code);header('Content-Type: text/html; charset=utf-8');header('X-Robots-Tag: noindex');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'");
    echo "<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>UI Forge · $code</title><main style='font:18px system-ui;padding:12vw;background:#161514;color:white;min-height:80vh'>UI Forge · $code<h1>$msg</h1><a style='color:#ffbc83' href='/'>Home</a> &nbsp; <a style='color:#ffbc83' href='/?view=account'>My account</a></main>";
    exit;
}
function servePage(string $filename): never
{
    header('Content-Type: text/html; charset=utf-8');
    $nonce = base64_encode(random_bytes(24));
    header('Cache-Control: private, no-store');
    header("Content-Security-Policy: default-src 'none'; script-src 'nonce-$nonce'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.googleusercontent.com https://avatars.githubusercontent.com; font-src 'self' data:; connect-src 'self' blob: data:; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; worker-src 'self' blob:; media-src 'self' blob: data:");
    if(!is_readable($filename))errorPage(503,'Build unavailable. Please try again later.');
    $html = preg_replace('/<script /', '<script nonce="'.$nonce.'" ', file_get_contents($filename), 1);
    // Nginx handles compression. Keep the local PHP process available for API calls.
    $html=pageMeta($html,$nonce);
    if ($_SERVER['REQUEST_METHOD']!=='HEAD') echo $html;
    exit;
}

// Run with PHP's built-in server. Only the public interface and hashed WebP images are served without the API.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$dist = dirname(__DIR__) . '/frontend/dist';
ini_set('display_errors','0');
header_remove('X-Powered-By');
header('X-Robots-Tag: noindex',true);
if(getenv('APP_ENV')==='production')header('Strict-Transport-Security: max-age=31536000');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: SAMEORIGIN');
header('Cross-Origin-Resource-Policy: same-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
if($path==='/mobile'||str_starts_with($path,'/mobile/'))mobileStatic($path);
if ($path!=='/studio' && $path!=='/admin' && $path!=='/admin/login' && !str_starts_with($path, '/api/')) {
    if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
        header('Allow: GET, HEAD');
        http_response_code(405);
        exit;
    }
    if(in_array($path,['/robots.txt','/sitemap.xml'],true))siteMap($path);
    $index = in_array($path, ['/', '/index.html','/forgot','/verify','/reset','/privacy','/terms','/refunds','/cookies','/contact','/about','/faq','/cancelled'], true);
    $media = preg_match('~^/media/[a-f0-9]{32}\.(webp|js|css)$~D', $path,$match);
    if ($index) servePage($dist.(is_file($dist.'/server.html') ? '/server.html' : '/index.html'));
    if (!$media || !is_file($dist.$path)) {
        errorPage(404,'Page not found');
    }
    $type=['webp'=>'image/webp','js'=>'text/javascript; charset=UTF-8','css'=>'text/css; charset=UTF-8'][$match[1]];
    header('Content-Type: '.$type);
    if($match[1]!=='webp'){
        header('Vary: Accept-Encoding');
        if(preg_match('/(?:^|,)\s*gzip\s*(?:,|$)/i',$_SERVER['HTTP_ACCEPT_ENCODING']??'') && is_file($dist.$path.'.gz')){
            header('Content-Encoding: gzip');
            $path.='.gz';
        }
    }
    header('Cache-Control: public, max-age=31536000, immutable');
    header('Content-Length: '.filesize($dist.$path));
    if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') readfile($dist.$path);
    exit;
}

header('Cache-Control: private, no-store');
header('Content-Type: application/json; charset=utf-8');
header('Referrer-Policy: no-referrer');
ini_set('display_errors', '0');
umask(0077);

require __DIR__ . '/oauth.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/billing.php';

require __DIR__ . '/accounts.php';
require __DIR__ . '/admin.php';

try {
    $config=settings();
    if($path==='/api/catalog' && getenv('APP_ENV')==='production' && !empty(siteSettings(database($config))['maintenance']))fail(503,'Maintenance in progress.');
    if ($path === '/api/catalog') {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail(405, 'Use GET.');
        if (!str_starts_with($config['dsn'] ?? '', 'mysql:')) reply(['items'=>null]);
        $db = database($config);
        reply(['items'=>catalogRows($db)]);
    }
    if($path==='/api/site') {
        $db=database($config);
        reply(['settings'=>siteSettings($db),'amount'=>mysqlMode($db)?planPrice($db):200]);
    }
    if ($path==='/api/paypal/webhook') webhook(database($config),$config);
    $secure = str_starts_with($config['url'], 'https://');
    session_save_path($config['data']);
    session_name(getenv('APP_ENV')==='testing'?'forge_test':'uiforge_session');
    session_set_cookie_params([
        'path'=>'/', 'secure'=>$secure, 'httponly'=>true, 'samesite'=>'Lax'
    ]);
    session_start(['use_trans_sid'=>0, 'use_strict_mode'=>1, 'use_only_cookies'=>1, 'gc_maxlifetime'=>7200]);
    if (($_SESSION['seen'] ?? time()) < time() - 7200 || ($_SESSION['started'] ?? time()) < time() - 43200) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['started'] ??= time();
    $_SESSION['seen'] = time();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    $db = database($config);
    validateDevice($db);
    if($path==='/studio'||str_starts_with($path,'/api/studio/')){
        require __DIR__.'/agent/api.php';
        studioApi($db,$config,$path);
    }
    if($path==='/api/search'||preg_match('~^/api/(?:admin/)?ml/[a-z]+$~D',$path)){
        require_once __DIR__.'/intelligence.php';
        mlApi($db,$config,$path);
    }
    if(str_starts_with($path,'/api/mobile/'))mobileApi($path,$_SERVER['REQUEST_METHOD'],$db,$config);
    if($path==='/admin/login'){
        if(!in_array($_SERVER['REQUEST_METHOD'],['GET','HEAD'],true)){
            header('Allow: GET, HEAD');
            http_response_code(405);
            exit;
        }
        if(adminAccess($db,$config)){
            header(($_GET['section']??null)==='ml' ? 'Location: /admin?section=ml' : 'Location: /admin', true, 303);
            exit;
        }
        servePage($dist.'/server.html');
    }
    if($path==='/admin'){
        if(!adminAccess($db,$config)){
            if(empty($_SESSION['uid'])){
                header('Content-Type: text/html; charset=utf-8');
                header(($_GET['section']??null)==='ml' ? 'Location: /admin/login?section=ml' : 'Location: /admin/login', true, 303);
                exit;
            }
            errorPage(403,'Administrator access required');
        }
        servePage($dist.'/server.html');
    }
    if($path==='/api/admin' && $_SERVER['REQUEST_METHOD']==='GET')adminRead($db,$config);
    if(str_starts_with($path,'/api/resource/') && $_SERVER['REQUEST_METHOD']==='GET')resourceGet($db,$config,substr($path,14));
    if ($path==='/api/avatar' && isset($_SESSION['uid'])) {
        if(!mysqlMode($db))fail(404,'Unavailable.');
        if ($_SERVER['REQUEST_METHOD']==='POST') {
            if(($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site')fail(403,'Request denied.');
            if(!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??''))fail(403,'Invalid token.');
            limitAttempts($db,'avatar:'.$_SESSION['uid'],12);
            sql($db,'UPDATE profiles SET avatar=? WHERE user_id=?',[imageBytes($_FILES['file']??[]),$_SESSION['uid']]);
            reply(['ok'=>true]);
        }
        $avatar=lookup($db,'SELECT avatar FROM profiles WHERE user_id=?',[$_SESSION['uid']])['avatar']??null;
        if(!$avatar)fail(404,'Avatar unavailable.');
        header('Content-Type: image/webp');header('Content-Length: '.strlen($avatar));echo $avatar;exit;
    }
    if ($path==='/api/premium') {
        if ($_SERVER['REQUEST_METHOD']!=='GET') fail(405,'Use GET.');
        if (!isset($_SESSION['uid'])) fail(401,'Sign in required.');
        if (!entitlement($db,$config)) fail(403,'Premium required.');
        session_write_close();
        if (!is_file(__DIR__.'/var/premium.html')) fail(503,'Build unavailable.');
        servePage(__DIR__.'/var/premium.html');
    }
    if ($path==='/api/receipt') {
        if ($_SERVER['REQUEST_METHOD']!=='GET') fail(405,'Use GET.');
        if (!isset($_SESSION['uid'])) fail(401,'Sign in required.');
        $id=filter_input(INPUT_GET,'id',FILTER_VALIDATE_INT);
        if (!$id) fail(404,'Receipt unavailable.');
        $receipt=lookup($db,'SELECT i.id,i.issued_at,p.mode,p.capture_ref,p.currency,p.amount,p.status FROM invoices i JOIN payments p ON p.id=i.payment_id WHERE i.id=? AND p.user_id=? AND p.mode=?',[$id,$_SESSION['uid'],$config['paypal']['mode']??'sandbox']);
        if (!$receipt) fail(404,'Receipt unavailable.');
        header('Content-Type: text/plain; charset=utf-8');
        header('Content-Disposition: attachment; filename="UI-Forge-'.$id.'.txt"');
        echo "UI Forge Premium · 30 days\n";
        foreach($receipt as $key=>$value) echo "$key  $value\n";
        exit;
    }
    auth($path, $_SERVER['REQUEST_METHOD'], $db, $config);
} catch (Throwable $e) {
    // Do not expose secrets, tokens, callback parameters or exception details to the browser.
    error_log('UI Forge API: ' . get_class($e) . ' in ' . basename($e->getFile()) . ' line ' . $e->getLine());
    fail(500, 'Account access is temporarily unavailable. Please try again later.');
}
