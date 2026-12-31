<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
require_once __DIR__.'/../backend/store.php';

try {
    require_once __DIR__.'/../backend/platform.php';
    $config = settings();
    if (!str_starts_with($config['dsn'] ?? '', 'mysql:')) throw new RuntimeException('Configuration MySQL requise.');
    $db = database($config);
    $info = $db->query("SELECT DATABASE() db, @@port port, VERSION() version, @@character_set_connection charset,
        @@character_set_database db_charset")->fetch();
    if ($info['db'] !== 'ui_forge' || $info['charset'] !== 'utf8mb4' || $info['db_charset'] !== 'utf8mb4') {
        throw new RuntimeException('Base ou encodage inattendu.');
    }
    echo json_encode($info), PHP_EOL;
    foreach (['users','favorites','auth_limits','categories','templates','components','oauth_accounts','plans','subscriptions','payments','payment_events','invoices','downloads','profiles','roles','sessions','account_tokens','notifications','admin_logs','contact_messages','settings','category_options','resource_files','coupons','coupon_redemptions','mobile_catalog','mobile_library','mobile_codes','ml_search','ml_mapping','ai_conversations','ai_messages','ai_projects','ai_versions','ai_usage','ai_preferences','ai_chunks','ai_attachments','ai_assets'] as $table) {
        $meta = lookup($db, 'SELECT ENGINE, TABLE_COLLATION FROM information_schema.tables
            WHERE table_schema=DATABASE() AND table_name=?', [$table]);
        if (!$meta || $meta['ENGINE'] !== 'InnoDB' || !str_starts_with($meta['TABLE_COLLATION'], $table==='mobile_codes'?'ascii_':'utf8mb4_')) {
            throw new RuntimeException("Moteur ou encodage incorrect pour $table.");
        }
        echo $table, ' ', $db->query("SELECT COUNT(*) FROM $table")->fetchColumn(), PHP_EOL;
    }
    $mobile = json_decode(file_get_contents(__DIR__.'/../mobile/server/catalog.json'),true,10,JSON_THROW_ON_ERROR);
    $rows = $db->query('SELECT id,kind,title,category,premium FROM mobile_catalog')->fetchAll();
    if(count($rows)!==100)throw new RuntimeException('Catalogue mobile incomplet.');
    foreach($rows as $row){
        $item=$mobile[$row['id']]??null;
        if(!$item || $item['title']!==$row['title'] || $item['category']!==$row['category']
            || $item['app']!==($row['kind']==='template') || (bool)$row['premium'])
            throw new RuntimeException('Synchroniser le catalogue mobile.');
    }
    echo "OK · 100 ressources mobiles synchronisées",PHP_EOL;
    $premium = $db->query("SELECT id FROM templates WHERE premium=1 AND source_path!='managed' UNION ALL SELECT id FROM components WHERE premium=1 AND source_path!='managed'")->fetchAll(PDO::FETCH_COLUMN);
    $private = ['3d-first-snow'];
    foreach (json_decode(file_get_contents(__DIR__.'/../frontend/templates/studio.json'),true,16,JSON_THROW_ON_ERROR) as $slug=>$entry) {
        $private[]='3d-'.$slug;
    }
    sort($private);
    sort($premium);
    if ($private!==$premium) throw new RuntimeException('Le classement Premium diffère des sources privées. Vérifier avant publication.');
    $expected = array_map('strval', json_decode(file_get_contents(__DIR__.'/../backend/catalog.json'), true, 8, JSON_THROW_ON_ERROR));
    $actual = [];
    foreach ($db->query('SELECT id,source_path,cover_path,premium FROM templates UNION ALL SELECT id,source_path,cover_path,premium FROM components') as $row) {
        if ($row['source_path']==='managed') continue;
        $actual[] = $row['id'];
        foreach (['source_path','cover_path'] as $key) {
            if (($key==='source_path' && $row['premium']) || $row[$key] === null) continue;
            if (str_contains($row[$key], '..') || (!is_file(__DIR__.'/../frontend/'.$row[$key]) && !is_file(__DIR__.'/../backend/premium/'.$row[$key]))) {
                throw new RuntimeException("Fichier introuvable pour ".$row['id']);
            }
        }
    }
    sort($expected, SORT_STRING);
    sort($actual, SORT_STRING);
    if ($expected !== $actual || count(array_unique($actual)) !== count($actual)) {
        throw new RuntimeException('Identifiants différents du catalogue intégré.');
    }
    $orphans = $db->query('SELECT COUNT(*) FROM favorites f LEFT JOIN users u ON f.user_id=u.id
        LEFT JOIN templates t ON t.id=f.item_id LEFT JOIN components c ON c.id=f.item_id
        WHERE u.id IS NULL OR (t.id IS NULL AND c.id IS NULL)')->fetchColumn();
    if ($orphans) throw new RuntimeException("Favoris à examiner ($orphans).");
    echo "OK · identifiants, sources, couvertures et favoris", PHP_EOL;
} catch (Throwable $error) {
    fwrite(STDERR, ($error instanceof RuntimeException && !$error instanceof PDOException
        ? $error->getMessage() : 'Vérification impossible. Contrôler MySQL, le schéma et la configuration.').PHP_EOL);
    exit(1);
}
