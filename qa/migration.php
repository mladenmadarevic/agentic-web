<?php namespace ProcessWire;
// Call from an isolated CLI test after provisioning. First invocation seeds unpublished records.
function testReplay($pw,Page $parent,string $key,array $rows):int {
 $count=Adapter::seed($pw,$parent,$key,$rows);
 if(Adapter::seed($pw,$parent,$key,$rows)!==0)throw new WireException('Replay wrote content');
 $rows[0]['values']['title'].=' changed';
 try{Adapter::seed($pw,$parent,$key,$rows);}catch(WireException $e){
 if($e->getMessage()==='Editorial conflict')return $count;
 throw $e;
 }
 throw new WireException('Missed editorial conflict');
}
