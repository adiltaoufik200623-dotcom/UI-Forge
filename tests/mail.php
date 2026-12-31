<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'||getenv('APP_ENV')!=='testing')exit(1);
require 'backend/platform.php';
$config=settings();
$path=$config['data'].'/outbox.jsonl';
$at=is_file($path)?filesize($path):0;
mailUser('qa@example.invalid','Account update','Hello <script>unsafe</script>','http://127.0.0.1:3097/?view=verify#test');
$html=json_decode(trim(file_get_contents($path,false,null,$at)),true,8,JSON_THROW_ON_ERROR)['html'];
if(!str_contains($html,'viewport')||!str_contains($html,'#test')||!str_contains($html,'&lt;script&gt;')||str_contains($html,'<script>'))exit(1);
echo "OK · local HTML outbox, mobile viewport, escaping, verification link\n";
