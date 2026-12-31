<?php
declare(strict_types=1);

function database(array $settings): PDO
{
    $db = new PDO($settings['dsn'] ?? 'sqlite:' . $settings['data'] . '/accounts.sqlite',
        $settings['db_user'] ?? null, $settings['db_password'] ?? null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    if ($db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql') {
        // The schema is installed once via phpMyAdmin. The application has no DDL rights.
        $db->exec("SET time_zone = '+00:00'");
        return $db;
    }
    $db->exec('PRAGMA busy_timeout=4000');
    $db->exec('PRAGMA foreign_keys=ON');
    $db->exec("CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(80) NOT NULL,
        email VARCHAR(254) NOT NULL UNIQUE,
        password_hash VARCHAR(255),
        provider VARCHAR(12) NOT NULL,
        provider_key CHAR(64) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    $db->exec("CREATE TABLE IF NOT EXISTS auth_limits (
        bucket CHAR(64) PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL
    )");
    $db->exec("CREATE TABLE IF NOT EXISTS favorites (
        user_id INTEGER NOT NULL,
        item_id VARCHAR(96) NOT NULL,
        PRIMARY KEY(user_id,item_id),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )");
    return $db;
}

function lookup(PDO $db, string $query, array $args): ?array
{
    $stmt = $db->prepare($query);
    $stmt->execute($args);
    return $stmt->fetch() ?: null;
}

// A per-address limit and an independent per-email limit, both with short retention.
function limitAttempts(PDO $db, string $key, int $limit): void
{
    $stamp = time();
    $bucket = hash('sha256', $key . '|' . intdiv($stamp, 600));
    $db->prepare('DELETE FROM auth_limits WHERE expires <= ?')->execute([$stamp]);
    $suffix = $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql'
        ? 'ON DUPLICATE KEY UPDATE attempts=attempts+1'
        : 'ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1';
    $db->prepare("INSERT INTO auth_limits (bucket, attempts, expires) VALUES (?, 1, ?) $suffix")
       ->execute([$bucket, $stamp+600]);
    $row = lookup($db, 'SELECT attempts FROM auth_limits WHERE bucket=?', [$bucket]);
    if ($row['attempts'] > $limit) {
        header('Retry-After: ' . (600 - $stamp % 600));
        fail(429, 'Too many attempts. Please try again later.');
    }
}

function createUser(PDO $db, string $name, string $email, string $provider, ?string $key, ?string $hash): int
{
    try {
        $stmt = $db->prepare('INSERT INTO users(name,email,provider,provider_key,password_hash) VALUES(?,?,?,?,?)');
        $stmt->execute([$name, $email, $provider, $key, $hash]);
        return (int)$db->lastInsertId();
    } catch (PDOException $e) {
        if ($e->getCode() !== '23000') throw $e;
        // Never link another identity to an existing account by email alone.
        if ($provider !== 'email') throw new DomainException('Existing identity');
        fail(409, 'This email is already registered. Please log in instead.');
    }
}
