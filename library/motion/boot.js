// Include synchronously in head before first paint (or inline with CSP nonce).
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || window.textMotionBoot) return;
  const style = document.createElement('style');
  style.textContent='[data-motion="text-lines"],[data-motion="text-words"],[data-motion="text-chars"]{opacity:0}';
  document.head.append(style);
  const guard = window.textMotionBoot = {active:true,expired:false,release(){clearTimeout(timer);style.remove();guard.active=false;}};
  const timer=setTimeout(()=>{guard.expired=true;guard.release();},2500);
})();
