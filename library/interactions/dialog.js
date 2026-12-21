export function mountDialog(dialog,{lock}={}){
  if(!dialog?.showModal)return {open(){},close(){},destroy(){}};
  let opener, release;
  const closed=()=>{release?.();release=null;opener?.focus({preventScroll:true});opener=null;};
  dialog.addEventListener('close',closed);
  return {open(trigger=document.activeElement){if(dialog.open)return;opener=trigger;dialog.showModal();release=lock?.acquire();},
    close(){if(dialog.open)dialog.close();},
    destroy(){if(dialog.open)dialog.close();closed();dialog.removeEventListener('close',closed);}};
}
