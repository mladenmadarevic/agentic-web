<?php namespace ProcessWire;
require_once __DIR__.'/Adapter.php';
$data=Adapter::view($page,['title'=>'title','description'=>'search_summary','copy'=>'studio_copy']);
$esc=fn($v)=>htmlspecialchars($v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
header('X-Robots-Tag: noindex, nofollow');
?><!doctype html><html lang="<?= $esc($config->projectLanguage) ?>"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title><?= $esc($data['title']) ?></title><meta name="robots" content="noindex, nofollow">
<meta name="description" content="<?= $esc($data['description']) ?>">
<link rel="canonical" href="<?= $esc($config->projectOrigin.$data['path']) ?>">
</head><body><nav><a href="/">Home</a><?php foreach($pages->get('/')->children('template=studio_service') as $item): ?>
 <a href="<?= $esc($item->url) ?>"><?= $esc($item->title) ?></a><?php endforeach ?></nav>
<main><h1><?= $esc($data['title']) ?></h1><p><?= $esc($data['copy']) ?></p></main></body></html>
