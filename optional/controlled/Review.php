<?php declare(strict_types=1);
namespace ProcessWire;
// Pure state transition for a private single-row store keyed by source and locale.
final class Review {
 static function transition(array $row,string $operation,array $values,array $allow,string $base,string $token,int $actor,callable $can):array {
  if(!$actor||!$can($actor,$operation,$row)||$row['base']!==$base||!hash_equals($row['token'],$token)||in_array($row['state'],['applied','discarded'],true))throw new WireException('Denied or stale');
  if($operation==='save'){
   foreach($values as $k=>$v)if(!in_array($k,$allow,true)||!is_string($v))throw new WireException('Protected');
   $row['payload']=$values;$row['state']='draft';unset($row['reviewer']);
  }elseif($operation==='approve'&&$row['state']==='draft'){
   $row['state']='approved';$row['reviewer']=$actor;
  }elseif($operation==='apply'&&$row['state']==='approved'){
   if(array_diff_key($row['payload'],array_flip($allow)))throw new WireException('Changed allowlist');
   $row['state']='applied';
  }elseif($operation==='discard')$row['state']='discarded';
  else throw new WireException('Invalid operation');
  $row['actor']=$actor;$row['token']=bin2hex(random_bytes(24));return $row;
 }
}
