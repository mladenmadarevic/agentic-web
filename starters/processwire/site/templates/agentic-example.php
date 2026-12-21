<?php namespace ProcessWire;
// Example only: integrate with existing template conventions and approved schema.
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title><?= $sanitizer->entities($page->title) ?></title><link rel="stylesheet" href="<?= $sanitizer->entities($config->urls->templates . 'assets/css/main.css') ?>"></head><body><a class="skip-link" href="#main">Skip to content</a><main id="main" class="container section stack"><h1><?= $sanitizer->entities($page->title) ?></h1></main><script type="module" src="<?= $sanitizer->entities($config->urls->templates . 'assets/js/main.js') ?>"></script></body></html>
