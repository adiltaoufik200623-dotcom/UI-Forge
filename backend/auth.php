<?php
declare(strict_types=1);

function reply(array $body, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(int $status, string $message): never
{
    reply(['error' => $message], $status);
}

function setIdentity(?int $id): void
{
    session_regenerate_id(true);
    $_SESSION = ['csrf'=>bin2hex(random_bytes(32)), 'uid'=>$id, 'seen'=>time(), 'started'=>time()];
}

function sendSession(PDO $db, array $config): never
{
    $user = isset($_SESSION['uid'])
        ? lookup($db, 'SELECT name,email,provider FROM users WHERE id=?', [$_SESSION['uid']])
        : null;
    $favorites = [];
    if ($user) {
        $statement = $db->prepare('SELECT item_id FROM favorites WHERE user_id=? ORDER BY item_id');
        $statement->execute([$_SESSION['uid']]);
        foreach ($statement->fetchAll(PDO::FETCH_COLUMN) as $id) {
            $favorites[] = preg_match('/^[0-9]+$/D', (string)$id) ? (int)$id : $id;
        }
    }
    reply(($user ? accountDetails($db,$config) + (mysqlMode($db)?accountState($db,$config,(int)$_SESSION['uid']):[]) : []) + ['favorites'=>$favorites,'user'=>$user, 'csrf'=>$_SESSION['csrf'], 'providers'=>availableProviders($config)]);
}

function auth(string $path, string $method, PDO $db, array $config): never
{
    if ($method === 'GET' && $path === '/api/auth/session') sendSession($db, $config);
    if (preg_match('~^/api/auth/callback/(google|github)$~D', $path, $match)) {
        if ($method !== 'GET') fail(405, 'Unexpected callback method.');
        finishOAuth($match[1], $_GET, $db, $config);
    }
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') fail(403, 'Request denied.');
    if ($method !== 'POST') fail(405, 'Use POST.');
    if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
        fail(403, 'Your session changed. Reload the page to continue.');
    }
    if($path==='/api/admin'){
        if(!adminAccess($db,$config))fail(403,'Owner verification required.');
        $payload=json_decode($_POST['payload']??'',true,12);
        if(!is_array($payload))fail(422,'Invalid payload.');
        adminWrite($db,$config,$payload);
    }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        fail(415, 'Expected JSON.');
    }
    $raw = file_get_contents('php://input', false, null, 0, 8193);
    if (strlen($raw)>8192) fail(413, 'Request too large.');
    $input = json_decode($raw, true, 8);
    if (!is_array($input) || !str_starts_with(ltrim($raw), '{')) fail(400, 'Invalid form.');
    if (mysqlMode($db) && str_starts_with($path,'/api/account/'))accountAction($db,$config,substr($path,13),$input);
    if (preg_match('~^/api/billing/(quote|order|capture|cancel|cancel-renewal|downloads)$~D',$path,$m)) billing($db,$config,$m[1],$input);
    if($path==='/api/auth/oauth' && isset($input['mobile'])){
        if(isset($_SESSION['uid']))fail(409,'Sign out first.');
        if($input['mobile']==='native')mobileStart($db,$config,$input);
        if(!in_array($input['mobile'],['web','popup'],true))fail(422,'Invalid client.');
        mobileFields($input,['mobile','provider']);
    }
    if ($path==='/api/auth/oauth' && isset($_SESSION['uid'])) {
        if (($input['link']??false)!==true || ($_SESSION['fresh']??0)<time()-600) fail(403,'Sign in again before connecting a provider.');
        limitAttempts($db,'link:'.$_SESSION['uid'],10);
        beginOAuth($config,$input);
    }
    if ($path === '/api/auth/favorite') {
        if (!isset($_SESSION['uid'])) fail(401, 'Please sign in again.');
        $item = $input['item'] ?? null;
        $save = $input['saved'] ?? null;
        if (!(is_string($item) || is_int($item)) || !is_bool($save)) fail(422, 'Invalid favorite.');
        $catalog = json_decode(file_get_contents(__DIR__.'/catalog.json'), true, 4, JSON_THROW_ON_ERROR);
        if (!in_array($item, $catalog, true) && !(mysqlMode($db) && is_string($item) && str_starts_with($item,"custom-"))) fail(422, 'Unknown catalog item.');
        // The build owns executable assets. Only accept new MySQL bookmarks for installed items.
        if ($save && $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql'
            && !lookup($db, 'SELECT id FROM templates WHERE id=? UNION ALL SELECT id FROM components WHERE id=?',
                [(string)$item, (string)$item])) fail(422, 'Unknown catalog item.');
        limitAttempts($db, 'bookmark:' . $_SESSION['uid'], 300);
        $query = $save
            ? ($db->getAttribute(PDO::ATTR_DRIVER_NAME)==='mysql'
                ? 'INSERT INTO favorites(user_id,item_id) VALUES (?,?) ON DUPLICATE KEY UPDATE item_id=item_id'
                : 'INSERT INTO favorites(user_id,item_id) VALUES (?,?) ON CONFLICT DO NOTHING')
            : 'DELETE FROM favorites WHERE user_id=? AND item_id=?';
        $args=[$_SESSION['uid'],(string)$item];
        if($save && mysqlMode($db))addFavorite($db,$query,$args);
        else $db->prepare($query)->execute($args);
        sendSession($db,$config);
    }
    if ($path === '/api/auth/logout') {
        if(mysqlMode($db)){
            sql($db,'DELETE FROM sessions WHERE id=?',[$_SESSION['device']??'']);rememberCookie('');
        }
        setIdentity(null);
        sendSession($db, $config);
    }
    if (isset($_SESSION['uid'])) fail(409, 'Log out first to use a different account.');
    limitAttempts($db, 'address:' . $_SERVER['REMOTE_ADDR'], 70);
    if ($path === '/api/auth/oauth') beginOAuth($config, $input);
    if (!in_array($path, ['/api/auth/login','/api/auth/signup'], true)) fail(404, 'Unknown action.');
    $email = is_string($input['email'] ?? null) ? strtolower(trim($input['email'])) : '';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email)>254) fail(422, 'Enter a valid email address.');
    $password = $input['password'] ?? null;
    if (!is_string($password) || strlen($password)>72 || str_contains($password, "\0")) {
        fail(422, 'Enter a valid password of at most 72 bytes.');
    }
    limitAttempts($db, 'email:' . $email, 12);
    $adminPasswordLogin = false;
    if ($path === '/api/auth/signup') {
        $name = is_string($input['name'] ?? null) ? trim($input['name']) : '';
        if (!preg_match('/^[^\p{C}]{1,80}$/uD', $name)) fail(422, 'Enter your name (up to 80 characters).');
        if (preg_match_all('/./us', $password)<8) fail(422, 'Use at least 8 characters for your password.');
        $id = createUser($db, $name, $email, 'email', null, password_hash($password, PASSWORD_DEFAULT));
    } else {
        $adminEmail = configuredAdminEmail($config);
        $adminPasswordLogin = $adminEmail !== null && hash_equals($adminEmail, $email) && adminPasswordValid($config, $password);
        if ($adminPasswordLogin) {
            $user = lookup($db, "SELECT u.id,COALESCE(p.state,'active') state FROM users u LEFT JOIN profiles p ON p.user_id=u.id WHERE LOWER(u.email)=?", [$email]);
            if(!$user || $user['state']!=='active' || (int)$user['id']!==ownerId($db))fail(403,'Account unavailable.');
            $id=(int)$user['id'];
        } else {
            $user = lookup($db, "SELECT id,password_hash FROM users WHERE email=? AND password_hash IS NOT NULL", [$email]);
            // Also run password_verify when the address is unknown.
            $dummy = '$2y$12$DjbZ/cjUW1ia67whhWQK4uiFFRTzzEZG9dOwKnwiHVrOie2b77S0u';
            if (!password_verify($password, $user['password_hash'] ?? $dummy) || !$user) {
                fail(401, 'The email or password is incorrect.');
            }
            $id = (int)$user['id'];
            if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
                $db->prepare('UPDATE users SET password_hash=? WHERE id=? AND password_hash=?')
                   ->execute([password_hash($password,PASSWORD_DEFAULT), $id, $user['password_hash']]);
            }
        }
    }
    setIdentity($id);
    registerSession($db,$id,($input['remember']??false)===true);
    if(mysqlMode($db) && $path==='/api/auth/signup'){
        notice($db,$id,'Welcome to UI Forge. Your Free account is ready.');sendLink($db,$id,'verify');
    }
    sendSession($db, $config);
}
