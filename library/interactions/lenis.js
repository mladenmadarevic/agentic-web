export function mountSmoothScroll({Lenis=window.Lenis,gsap=window.gsap,ScrollTrigger=window.ScrollTrigger,lock,options={}}={}){
  if(!Lenis||!gsap||!ScrollTrigger)return ()=>{};
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const lenis=new Lenis({lerp:.1,anchors:true,...options,autoRaf:false});
    const tick=s=>lenis.raf(s*1000), update=()=>ScrollTrigger.update();
    lenis.on('scroll',update);gsap.ticker.add(tick);
    const unsubscribe=lock?.subscribe(v=>v?lenis.stop():lenis.start());
    return ()=>{unsubscribe?.();gsap.ticker.remove(tick);lenis.off('scroll',update);lenis.destroy();};
  });return ()=>media.revert();
}
