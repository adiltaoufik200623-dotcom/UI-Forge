<?php
if(PHP_SAPI!=='cli')exit;
require __DIR__.'/../backend/store.php';
require __DIR__.'/../backend/platform.php';
require __DIR__.'/../backend/catalogue.php';
require __DIR__.'/../backend/billing.php';
require __DIR__.'/../backend/agent/retrieval.php';
$db=database(settings());$cfg=studioConfig();
$docs=studioCatalog($db);
$rows=studioIndex($db,$docs,$cfg['EMBEDDING_MODEL'],true);
echo count($docs).' documents, '.count(array_filter(array_column($rows,'embedding'))).'/'.count($rows)." vectors\n";
if(isset($argv[1]))echo implode(' / ',array_column(studioSearch($db,$docs,$argv[1],false),'title'))."\n";
