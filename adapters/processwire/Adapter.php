<?php namespace ProcessWire;
final class Adapter {
 const VERSION='1.4.1';
 static function provision($pw,array $model,bool $apply=false):array {
  if(PHP_SAPI!=='cli'||!$pw->user->isSuperuser())throw new WireException('CLI only');
  $writes=[];
  foreach($model['fields'] as $name=>$type){
   $f=$pw->fields->get($name);
   if($f && (string)$f->type!=='Fieldtype'.$type)throw new WireException("Field collision $name");
   if(!$f){
    $writes[]=$name;
    if(!$apply)continue;
    $f=new Field();$f->name=$name;$f->label=ucfirst(str_replace('_',' ',$name));$f->type='Fieldtype'.$type;
    if($type==='Image'){$f->maxFiles=1;$f->extensions='jpg jpeg png webp';}
    $f->save();
   }
  }
  foreach($model['types'] as $name=>$def){
   $t=$pw->templates->get($name);
   if(!$t){
    if($pw->fieldgroups->get($name))throw new WireException("Group collision $name");
    $writes[]=$name;
    if(!$apply)continue;
    $g=new Fieldgroup();$g->name=$name;$g->add($pw->fields->get('title'));$g->save();
    $t=new Template();$t->name=$name;$t->fieldgroup=$g;$t->save();
   }
   foreach($def['fields'] as $key){
    if($t->fieldgroup->hasField($key))continue;
    $writes[]="$name.$key";
    if($apply){$t->fieldgroup->add($pw->fields->get($key));$t->fieldgroup->save();}
   }
  }
  foreach($model['types'] as $name=>$def){
   $t=$pw->templates->get($name);if(!$t||!isset($def['parents']))continue;
   $ids=array_map(function($k)use($pw){return $pw->templates->get($k)->id??throw new WireException("Unknown parent $k");},$def['parents']);
   if($t->parentTemplates && $t->parentTemplates!=$ids)throw new WireException('Family conflict');
   if(!$t->parentTemplates||!$t->noChildren){
    $writes[]="$name.family";
    if($apply){$t->parentTemplates=$ids;$t->noChildren=1;$t->save();}
   }
  }
  return $writes;
 }
 static function seed($pw,$parent,string $identity,array $rows):int {
  if(PHP_SAPI!=='cli'||!$pw->user->isSuperuser()||!$parent->id)throw new WireException('Invalid scope');
  $writes=0;$seen=[];
  foreach($rows as $row){
   $id=$row['id'];if(!preg_match('/^[a-z0-9-]+$/D',$id)||isset($seen[$id]))throw new WireException('Invalid identity');
   $seen[$id]=1;$matches=$pw->pages->find("include=all, $identity=$id");
   if(count($matches)>1)throw new WireException('Duplicate');
   $t=$pw->templates->get($row['type']);
   if(!$t||!in_array($parent->template->id,$t->parentTemplates)||!$t->fieldgroup->hasField($identity))throw new WireException('Family');
   $p=$matches->first();
   if($p){
    if($p->parent->id!=$parent->id||$p->template->id!=$t->id||$p->name!==$row['slug'])throw new WireException('Route conflict');
    foreach($row['values'] as $key=>$v)if((string)$p->getUnformatted($key)!==$v)throw new WireException('Editorial conflict');
    continue;
   }
   if($parent->child('include=all, name='.$pw->sanitizer->pageName($row['slug']))->id)throw new WireException('Occupied route');
   $p=new Page();$p->template=$t;$p->parent=$parent;$p->name=$row['slug'];$p->set($identity,$id);
   foreach($row['values'] as $key=>$v){
    if(!$t->fieldgroup->hasField($key)||$key===$identity||!is_string($v))throw new WireException('Invalid seed');
    $p->set($key,$v);
   }
   $p->addStatus(Page::statusUnpublished);$p->save();$writes++;
  }
  return $writes;
 }
 static function view($page,array $map):array {
  if(!$page->viewable()||$page->isUnpublished()||$page->isTrash())throw new WireException('Private');
  $out=['path'=>$page->url];
  foreach($map as $key=>$field){
   if(!$page->viewable($field))throw new WireException('Private field');
   $out[$key]=(string)$page->getUnformatted($field);
  }
  return $out;
 }
}
