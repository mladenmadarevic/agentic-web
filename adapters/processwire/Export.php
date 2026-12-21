<?php namespace ProcessWire;
require_once __DIR__.'/Access.php';
require_once __DIR__.'/Adapter.php';
final class Export {
 // Feed reviewed items only. Policy and renderer are trusted server-side callbacks.
 static function collect(iterable $records,array $types,array $map,callable $policy,callable $render):array {
  if(PHP_SAPI!=='cli'||!wire('user')->isGuest())throw new WireException('Guest CLI projection required');
  $rows=[];
  foreach($records as $page){
   $gate=$policy($page);
   if(!Access::eligible($page,$types,($gate['approved']??false)===true,($gate['localeReady']??false)===true)
     ||($gate['draft']??true)!==false||empty($gate['id'])||empty($gate['lang']))throw new WireException('Ineligible record');
   $data=Adapter::view($page,$map);
   $html=$render($page,$data);
   if(!is_string($html)||!hash_equals($gate['htmlHash']??'',hash('sha256',$html)))throw new WireException('Unreviewed rendering');
   $rows[]=['id'=>$gate['id'],'lang'=>$gate['lang'],'path'=>$data['path'],'title'=>$data['title'],
    'description'=>$data['description'],'html'=>$html,'published'=>true,'approved'=>true,'public'=>true,'draft'=>false];
  }
  return $rows;
 }
}
