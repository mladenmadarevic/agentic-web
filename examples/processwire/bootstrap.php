<?php namespace ProcessWire;
// Include AFTER a trusted, isolated ProcessWire CLI bootstrap. No database settings here.
if(PHP_SAPI!=='cli'||!$user->isSuperuser()||getenv('AWF_DISPOSABLE')!=='yes')throw new WireException('Isolated CLI only');
require_once __DIR__.'/adapters/processwire/LocaleProvision081.php';
require_once __DIR__.'/adapters/processwire/Adapter.php';
$c=json_decode(file_get_contents(__DIR__.'/project/features.json'),true,512,JSON_THROW_ON_ERROR);
$result=LocaleProvision081::run(wire(),$c['languages'],$c['primary'],'English');
if(isset($result['restart'])){echo "Restart CLI\n";return;}
$model=require __DIR__.'/model.php';
echo json_encode(Adapter::provision(wire(),$model,true)),"\n";
echo Adapter::seed(wire(),$pages->get('/'),'record_uid',$model['rows'])," rows created\n";
