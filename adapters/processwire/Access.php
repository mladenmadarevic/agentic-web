<?php namespace ProcessWire;
final class Access {
 // Only opt-in templates with explicit role lists. Never install on system templates.
 static function configure($pw,Template $template,array $matrix,bool $apply=false):bool {
  if(PHP_SAPI!=='cli'||!$pw->user->isSuperuser()||($template->flags & Template::flagSystem))throw new WireException('Denied');
  $changed=!$template->useRoles;
  foreach(['view','edit','add','create'] as $action){
   if(!isset($matrix[$action]))throw new WireException('Incomplete role matrix');
   $roles=[];
   foreach($matrix[$action] as $name){
    $role=$pw->roles->get($name);
    if(!$role->id||($name==='guest'&&$action!=='view'))throw new WireException('Invalid role');
    $roles[]=$role->id;
   }
   $actual=[];foreach($template->getRoles($action) as $role)$actual[]=$role->id;
   sort($actual);sort($roles);
   if($actual!==$roles)$changed=true;
  }
  if($changed&&$apply){
   $template->useRoles=1;
   foreach(['view','edit','add','create'] as $action){
    $list=new PageArray();foreach($matrix[$action] as $name)$list->add($pw->roles->get($name));
    $template->setRoles($list,$action);
   }
   $template->save();
  }
  return $changed;
 }
 static function eligible(Page $page,array $allowedTemplates,bool $approved,bool $localeReady):bool {
  return wire('user')->isGuest()&&$approved&&$localeReady&&in_array($page->template->name,$allowedTemplates,true)&&!$page->isHidden()&&!$page->isUnpublished()&&!$page->isTrash()&&$page->viewable();
 }
}
