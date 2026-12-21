const seen = new WeakSet();

// Compare the browser's original word positions with the masked lines before paint.
function textLayout(target) {
  const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
  const range=document.createRange(), rows=new Map(), words=[];
  while(walker.nextNode()){
    const node=walker.currentNode;
    for(const match of node.data.matchAll(/\S+/g)){
      range.setStart(node,match.index);
      range.setEnd(node,match.index+match[0].length);
      const rect=range.getBoundingClientRect();
      words.push({text:match[0],left:rect.left});
      const top=Math.round(rect.top);
      if(!rows.has(top)) rows.set(top,[]);
      rows.get(top).push(match[0]);
    }
  }
  return {words,rows:[...rows.values()].map(row=>row.join(' '))};
}

// Text-only primitive. Splits are temporary and revert to the original DOM.
export function createTextReveal(target, options) {
  const {gsap, ScrollTrigger, SplitText} = window;
  if (!gsap || !ScrollTrigger || !SplitText || seen.has(target) || window.textMotionBoot?.expired) return {finish(){},destroy(){}};
  let split, tween, trigger, timer, started=false, disposed=false, cancelled=false;
  if (!options.immediate && !window.textMotionBoot?.active && target.getBoundingClientRect().top < innerHeight) return {finish(){},destroy(){}};
  const originalStyle=target.getAttribute('style');
  target.style.opacity='0';
  const finish = () => {
    if(cancelled)return; cancelled=true;clearTimeout(timer);tween?.kill();split?.revert();split=null;
    originalStyle===null?target.removeAttribute('style'):target.setAttribute('style',originalStyle);
    seen.add(target);
  };
  const play = async () => {
    if(started || disposed || seen.has(target)) return;
    started=true;
    // Reserve the entrance while fonts load; never expose text and then hide it again.
    await Promise.race([document.fonts?.ready || Promise.resolve(),new Promise(resolve=>setTimeout(resolve,options.fontWait))]);
    if(disposed || cancelled || (document.fonts && document.fonts.status!=='loaded') || target.getBoundingClientRect().bottom<=0) {finish();return;}
    try {
      // Split wrappers must not change intrinsic flex/grid sizing during playback.
      const box=target.getBoundingClientRect();
      const heading=target.matches('h1,h2,h3,h4,h5,h6');
      const {rows,words}=textLayout(target);
      if(heading) target.style.display='block';
      target.style.width=`${box.width}px`;target.style.height=`${box.height}px`;
      split=SplitText.create(target,{
        type:options.variant==='lines'?'lines':`lines,words${options.variant==='chars'?',chars':''}`,
        mask:'lines',aria:'auto',autoSplit:true,
        linesClass:'motion-text-line',wordsClass:'motion-text-word',charsClass:'motion-text-char',
        onSplit(self) {
          split=self; // Own cleanup even if tween construction throws inside this callback.
          // Inline blocks lose kerning across spaces. Align their ink to the
          // original text before GSAP starts, without changing line wrapping.
          if(options.variant==='words' && self.words.length===words.length){
            const fontSize=parseFloat(getComputedStyle(target).fontSize);
            const offsets=self.words.map((word,i)=>{
              const range=document.createRange();
              range.selectNodeContents(word);
              return words[i].left-range.getBoundingClientRect().left;
            });
            self.words.forEach((word,i)=>{
              if(word.textContent===words[i].text && offsets[i] && Math.abs(offsets[i])<fontSize){
                word.style.position='relative';
                word.style.left=offsets[i]+'px';
              }
            });
          }
          const units=self[options.variant];
          const each=Math.min(options.stagger,options.maxStagger/Math.max(1,units.length-1));
          const animation=gsap.fromTo(units,{yPercent:options.travel},{yPercent:0,duration:options.duration,
            ease:options.ease,stagger:each,delay:options.delay||0,
            onComplete:()=>{queueMicrotask(finish);}});
          return animation;
        },
      });
      tween=split.animation;
      const lineHeight=parseFloat(getComputedStyle(target).lineHeight);
      if(heading && (split.lines.length!==rows.length || split.lines.some((line,i)=>
        line.offsetHeight>lineHeight*1.5 || line.textContent.trim().replace(/\s+/g,' ')!==rows[i]))){
        // A tight fit can change when kerning is interrupted. Reveal the intact heading.
        tween?.kill();
        split.revert();
        split=null;
        originalStyle===null?target.removeAttribute('style'):target.setAttribute('style',originalStyle);
        tween=gsap.fromTo(target,{opacity:0,y:12},{opacity:1,y:0,duration:options.duration,
          ease:options.ease,delay:options.delay||0,onComplete:()=>queueMicrotask(finish)});
      }else target.style.opacity='1';
      timer=setTimeout(finish,(options.duration+options.maxStagger+(options.delay||0)+.5)*1000);
    }catch(error){finish();console.warn('Text motion unavailable; original text restored.',error);}
  };
  if(options.immediate){play();}
  else if(target.getBoundingClientRect().bottom<=0) {seen.add(target);finish();}
  else {
    try { trigger=ScrollTrigger.create({trigger:target,start:options.start,end:'bottom top',onEnter:play,onLeave:()=>{seen.add(target);finish();}}); } catch(error) { finish(); }
    // A heading already within the visible reading zone still gets its entrance.
    const rect=target.getBoundingClientRect();
    if(rect.top<innerHeight*options.visibleThreshold && rect.bottom>0) play();
  }
  return {finish,destroy:()=>{disposed=true;trigger?.kill();finish();}};
}
