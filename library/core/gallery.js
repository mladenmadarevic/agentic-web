// Structure: stage, direct slide children, then a hidden controls container.
export function enhanceStage(stage){
 const slides=[...stage.querySelectorAll(':scope > .gallery__slide')];
 const controls=stage.querySelector(':scope > [data-controls]');
 const buttons=controls?.querySelectorAll('button');
 if(slides.length<2||buttons?.length!==2||!window.ResizeObserver)return ()=>{};
 let current=0;
 const originals=slides.map(s=>[s.style.transform,s.getAttribute('aria-hidden'),s.inert]);
 function paint(){
  const stride=slides[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(stage).columnGap)||0);
  slides.forEach((s,i)=>{
   s.style.transform='translateX('+((i-current)*stride)+'px)';
   s.inert=i!==current;s.setAttribute('aria-hidden',String(i!==current));
  });
 }
 function move(e){current=(current+(e.currentTarget===buttons[0]?-1:1)+slides.length)%slides.length;paint()}
 stage.classList.add('is-ready');paint();controls.hidden=false;
 const observer=new ResizeObserver(paint);observer.observe(stage);
 buttons.forEach(b=>b.addEventListener('click',move));
 return ()=>{
  observer.disconnect();buttons.forEach(b=>b.removeEventListener('click',move));
  stage.classList.remove('is-ready');controls.hidden=true;
  slides.forEach((s,i)=>{const [transform,aria,inert]=originals[i];s.style.transform=transform;s.inert=inert;if(aria===null)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden',aria)});
 };
}
