<?php
// Copy to config.local.php outside the web root. Never commit or share this file with real values.
$settings = [
    'url' => 'http://127.0.0.1:3000',
    // Prefer setting ADMIN_EMAIL, ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) as server-side environment variables.
    'admin_email' => '',
    'admin_password_hash' => '',
    // Import database/ui_forge.sql first. Omit dsn for SQLite.
    'dsn' => 'mysql:host=127.0.0.1;port=3306;dbname=ui_forge;charset=utf8mb4',
    'db_user' => 'ui_forge_app',
    'db_password' => '',
    'google' => ['id' => '', 'secret' => ''],
    'github' => ['id' => '', 'secret' => ''],
];

$services = __DIR__.'/services.local.php';
return is_file($services) ? array_replace_recursive($settings, require $services) : $settings;
