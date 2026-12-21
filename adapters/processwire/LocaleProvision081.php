<?php declare(strict_types=1); namespace ProcessWire;
/** CLI-only. Supply an isolated clean site, ordered code => title pairs, default code and explicit authorization for the stock label. */
final class LocaleProvision081 {
 const VERSION='1.0.0';
 static function run($pw,array $labels,string $primary,?string $replaceStock=null):array{
  if(PHP_SAPI!=='cli'||!$pw->user->isSuperuser()||!isset($labels[$primary]))throw new WireException('Invalid provisioning context');
  foreach($labels as $code=>$text)if(!preg_match('/^[a-z]{2,3}(-[a-z0-9]+)*$/D',$code)||!trim($text))throw new WireException('Invalid locale');
  $writes=[];$modules=$pw->modules;
  if(count($labels)===1&&!$modules->isInstalled('LanguageSupport'))return ['primary'=>$primary,'writes'=>[]];
  foreach(['LanguageSupport','LanguageSupportFields','LanguageSupportPageNames'] as $module){
   if(!$modules->isInstalled($module)){
    if(!$modules->install($module))throw new WireException("Cannot install $module");
    return ['restart'=>true,'writes'=>[$module]];
   }
  }
  $languages=$pw->languages;$default=$languages->getDefault();$parent=$default->parent;
  if(!$parent->id||$parent->id!=(int)$modules->get('LanguageSupport')->languagesPageID)throw new WireException('Invalid native language container');
  foreach($languages->getAll() as $l)if(!$l->isDefault()&&(!isset($labels[$l->name])||$l->name===$primary||$l->parent_id!=$parent->id))throw new WireException('Unexpected language or default change');
  $default->of(false);
  if((string)$default->title!==$labels[$primary]){
   if((string)$default->title!==$replaceStock||count($languages)>1)throw new WireException('Existing default label conflict');
   $default->title=$labels[$primary];$default->save('title');$writes[]='label';
  }
  if(count($labels)===1)return compact('primary','writes');
  foreach($labels as $code=>$name){
   if($code===$primary)continue;
   $l=$languages->get($code);
   if(!$l->id){
    if($pw->pages->get("template=language,name=$code,include=all")->id||$parent->child("name=$code,include=all")->id)throw new WireException('Language collision');
    $l=new Language();$l->parent=$parent;$l->template=$default->template;$l->name=$code;$l->title=$name;
    if(!$l->save())throw new WireException('Cannot save language');
    $writes[]=$code;
    return ['restart'=>true,'writes'=>$writes];
   }
   if($l->parent_id!=$parent->id||(string)$l->title!==$name)throw new WireException('Language identity conflict');
   $id=(int)$l->id;
   foreach(['name','status'] as $prefix)if(!$pw->database->query("SHOW COLUMNS FROM pages LIKE '$prefix$id'")->fetch())throw new WireException("Missing $prefix for $code");
   foreach($pw->fields as $f)if($f->type instanceof FieldtypeLanguageInterface){
    $table=$pw->database->escapeTable($f->table);
    if(!$pw->database->query("SHOW COLUMNS FROM `$table` LIKE 'data$id'")->fetch())throw new WireException("Missing localized storage $table");
   }
   $home=$pw->pages->get('/');$home->of(false);$col="name$id";
   if($home->$col&&$home->$col!==$code)throw new WireException('Existing route conflict');
   if(!$home->$col){
    $home->$col=$code;$home->set("status$id",0);$home->save();$writes[]='prefix-'.$code;
   }
   if($home->get("status$id"))throw new WireException('Unexpected active secondary homepage');
  }
  $title=$pw->fields->get('title');
  if((string)$title->type==='FieldtypePageTitle'){
   $title->type='FieldtypePageTitleLanguage';$title->save();$writes[]='title';
  }
  if((string)$title->type!=='FieldtypePageTitleLanguage')throw new WireException('Unsupported title');
  if($writes)return ['restart'=>true,'writes'=>$writes];
  return compact('primary','writes');
 }
}