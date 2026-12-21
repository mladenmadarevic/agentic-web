import {mountMotion} from '../library/motion/index.js';
const $=id=>document.getElementById(id);
let dispose=()=>{};
const original=$('demo').innerHTML;
const read=()=>({text:{duration:Number($('duration').value),mobileDuration:Number($('duration').value),[$('variant').value+'Stagger']:Number($('stagger').value)},scaleReveal:{initialScale:Number($('scale').value)},imageProfile:$('profile').value});
function config(){ const v=read(); $('config').textContent=JSON.stringify(v,null,2); return v;}
for(const id of ['duration','stagger','scale','variant','profile'])$(id).addEventListener('input',config);
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(read(),null,2));$('status').textContent='Configuration copied.';}catch{$('status').textContent='Clipboard unavailable; select and copy the displayed configuration.';}});
$('apply').addEventListener('click',()=>{
  const v=config(); dispose();$('demo').innerHTML=original;
  const title=$('demo').querySelector('h2');title.dataset.motion='text-'+$('variant').value;
  $('demo').querySelector('[data-motion="image"]').dataset.motionProfile=v.imageProfile;
  if(!window.gsap||!window.ScrollTrigger||!window.SplitText){$('status').textContent='GSAP dependencies not installed. Settings and static preview available; live animation not running.';return;}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('status').textContent='Reduced motion: static preview.';return;}
  // Explicit replay requested: guard active only for this synchronous mount.
  window.textMotionBoot={active:true,expired:false,release(){this.active=false;}};
  window.scrollTo(0,0);dispose=mountMotion($('demo'),v);$('status').textContent='Motion mounted. Scroll through the samples.';
});
config();
for(const name of ['gsap.min.js','ScrollTrigger.min.js','SplitText.min.js']){
  try{await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='./vendor/'+name;s.onload=ok;s.onerror=fail;document.head.append(s);});}
  catch{ $('status').textContent='Local GSAP files missing. Copy authorized gsap.min.js, ScrollTrigger.min.js and SplitText.min.js into playground/vendor/.';break;}
}
