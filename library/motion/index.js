import {createTextReveal} from './text.js';
import {createReveal} from './reveals.js';
import {createScaleReveal} from './scale-reveal.js';
import {motionSettings} from './settings.js';
const mounts=new WeakMap();
export function mountMotion(root=document, overrides={}){
  mounts.get(root)?.();
  const settings=Object.fromEntries(Object.entries(motionSettings).map(([k,v])=>[k,{...v,...overrides[k]}]));
  const {gsap,ScrollTrigger,SplitText}=window;
  const boot=window.textMotionBoot;
  if(!gsap||!ScrollTrigger){boot?.release();return ()=>{};}
  let media, items=[], scale=[], disposed=false;
  const finish=()=>items.forEach(i=>i.finish());
  const cleanupItems=()=>{items.forEach(i=>i.destroy());items=[];};
  const dispose=()=>{if(disposed)return;disposed=true;media?.revert();cleanupItems();scale.forEach(f=>f());root.removeEventListener('focusin',finish);for(const n of ['resize','hashchange','beforeprint','pagehide'])window.removeEventListener(n,finish);mounts.delete(root);boot?.release();};
  try{
    gsap.registerPlugin(ScrollTrigger);if(SplitText)gsap.registerPlugin(SplitText);
    const c=settings.reveals,t=settings.text;
    media=gsap.matchMedia();
    media.add({mobile:'(max-width: '+c.mobileMaxWidth+'px)',desktop:'(min-width: '+(c.mobileMaxWidth+1)+'px)',reduced:'(prefers-reduced-motion: reduce)'},ctx=>{
      if(ctx.conditions.reduced)return;
      const m=ctx.conditions.mobile;
      try{
        for(const target of root.querySelectorAll('[data-motion="text-lines"],[data-motion="text-words"],[data-motion="text-chars"]')){
          if(!SplitText||target.querySelector('a,button,input,select,textarea,[tabindex]'))continue;
          const variant=target.dataset.motion.slice(5);
          items.push(createTextReveal(target,{...t,variant,duration:m?t.mobileDuration:t.duration,start:m?t.mobileStart:t.start,visibleThreshold:m?t.mobileThreshold:t.visibleThreshold,stagger:t[variant+'Stagger'],immediate:boot?.active&&target.hasAttribute('data-motion-immediate')&&scrollY<10&&!location.hash}));
        }
        const base={duration:m?c.mobileDuration:c.duration,distance:m?c.mobileDistance:(innerWidth<=c.tabletMaxWidth?c.tabletDistance:c.distance),start:m?c.mobileStart:c.start,ease:c.ease};
        for(const target of root.querySelectorAll('[data-motion="text"],[data-motion="image"],[data-motion="image-mask"]')){
          const kind=target.dataset.motion, image=kind!=='text';
          items.push(createReveal(target,{...base,kind:kind==='image-mask'?'mask':kind,hideUntilEnter:kind==='image'&&(target.dataset.motionProfile==='staged'||!!target.closest('[data-reveal-images]')),duration:image?(m?c.mobileImageDuration:c.imageDuration):base.duration,ease:image?c.imageEase:c.ease,trigger:target.closest('[data-motion-trigger-container]')||target}));
        }
        for(const group of root.querySelectorAll('[data-motion="group"]'))[...group.querySelectorAll(':scope > [data-motion-item]')].forEach((el,i)=>items.push(createReveal(el,{...base,delay:m?0:Math.min(i,2)*c.stagger})));
      }catch(e){cleanupItems();console.warn('Optional motion skipped',e);}
      return cleanupItems;
    });
    for(const el of root.querySelectorAll('[data-motion="scale-reveal"]'))scale.push(createScaleReveal(el,settings.scaleReveal));
    root.addEventListener('focusin',finish);for(const n of ['resize','hashchange','beforeprint','pagehide'])window.addEventListener(n,finish);
    mounts.set(root,dispose);
  }catch(e){dispose();console.warn('Motion initialization failed',e);}
  finally{boot?.release();}
  return dispose;
}
