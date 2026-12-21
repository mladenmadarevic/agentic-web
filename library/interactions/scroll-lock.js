// Owner tokens, not a single Boolean. Optional Lenis adapter subscribes.
export function createScrollLock(doc=document){
  const owners=new Set(), listeners=new Set();
  const notify=()=>{doc.documentElement.toggleAttribute('data-scroll-locked',owners.size>0);for(const fn of listeners)fn(owners.size>0);};
  return {acquire(){const token={};owners.add(token);notify();return ()=>{if(owners.delete(token))notify();};},
  subscribe(fn){listeners.add(fn);fn(owners.size>0);return ()=>listeners.delete(fn);},
  get locked(){return owners.size>0;},destroy(){owners.clear();notify();listeners.clear();}};
}
