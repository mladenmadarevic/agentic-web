<?php namespace ProcessWire;
// Run after isolated CLI bootstrap with Review.php loaded.
function testControlled():void {
 $can=fn($id,$action)=>in_array($action,[1=>['save','discard'],2=>['approve'],3=>['apply']][$id]??[],true);
 $row=['base'=>'source','token'=>'initial','state'=>'draft'];
 $change=fn($r,$op,$actor,$v=[],$base='source')=>Review::transition($r,$op,$v,['copy'],$base,$r['token'],$actor,$can);
 $reject=function($fn){try{$fn();}catch(WireException $e){return;}throw new WireException('Expected denial');};
 $reject(fn()=>$change($row,'save',2));
 $reject(fn()=>$change($row,'save',1,['technical'=>'no']));
 $draft=$change($row,'save',1,['copy'=>'demo']);
 $approved=$change($draft,'approve',2);
 $reject(fn()=>$change($approved,'apply',3,[],'stale'));
 $reject(fn()=>$change($change($approved,'save',1),'apply',3));
 $reject(fn()=>$change($change($approved,'apply',3),'apply',3));
}
