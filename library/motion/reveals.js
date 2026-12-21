
const seen = new WeakSet();

export function createReveal(target, options) {
  const { gsap, ScrollTrigger } = window;
  const original = target.getAttribute('style');
  let tween, trigger, masks, timer, finished = false, started = false;
  const restore = () => original === null ? target.removeAttribute('style') : target.setAttribute('style', original);
  let pending = false;
  const clearPending = () => { if (pending) { restore(); pending = false; } };
  const finish = () => {
    if (finished) return;
    clearPending();
    if (!started) { finished=true; seen.add(target); return; }
    finished = true;
    clearTimeout(timer);
    tween?.kill();
    masks?.remove();
    restore();
    seen.add(target);
  };
  const play = () => {
    if (seen.has(target) || finished) return;
    // Restore the original style before GSAP records its matchMedia revert state.
    clearPending();
    started = true;
    seen.add(target);
    if (target.getBoundingClientRect().bottom <= 0) { finish(); return; }
    try {
      const common = {duration:options.duration, ease:options.ease, delay:options.delay || 0, onComplete:()=>queueMicrotask(finish)};
      // Masks own clip-path only; existing image crop transforms are untouched.
      if (options.kind === 'mask') {
        tween = gsap.fromTo(target, {clipPath:'inset(0% 0% 100% 0%)'}, {...common, clipPath:'inset(0% 0% 0% 0%)'});
      } else if (options.kind === 'image') {
        tween = gsap.fromTo(target, {opacity:options.hideUntilEnter ? 0 : (options.fromOpacity ?? 0.15)}, {...common, opacity:1});
      } else {
        tween = gsap.fromTo(target, {opacity:0, y:options.distance}, {...common, opacity:1, y:0});
      }
      // Independent fail-open guard if an optional animation is interrupted.
      timer = setTimeout(finish, (options.duration + (options.delay || 0) + (masks?.inners.length || 1)*(options.stagger || 0) + .25)*1000);
    } catch (error) {
      finish();
      console.warn('Reveal unavailable; retaining visible content.', error);
    }
  };
  if (seen.has(target)) return {finish, destroy:finish};
  if (options.immediate) play();
  else if (target.getBoundingClientRect().top < innerHeight) {seen.add(target);finished=true;}
  else {
    try {
      // Reserve the layout while waiting for the scroll threshold.
      if (options.hideUntilEnter) {
        pending = true;
        target.style.opacity = '0';
      }
      trigger = ScrollTrigger.create({trigger:options.trigger || target, start:options.start, end:'bottom top',
        onEnter:play, onLeave:() => {if(started) finish();else {clearPending();seen.add(target);finished=true;}}});
    } catch (error) { clearPending(); finish(); }
  }
  return {finish, destroy:() => {trigger?.kill(); clearPending(); finish();finished=true;}};
}
