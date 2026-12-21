const instances = new WeakMap();

export function createScaleReveal(container, config) {
  instances.get(container)?.();
  const targets = container.querySelectorAll('[data-motion-target]');
  const { gsap, ScrollTrigger } = window;
  if (targets.length !== 1 || !gsap || !ScrollTrigger) return () => {};
  const target = targets[0];
  const originalStyle = target.getAttribute('style');
  const restore = () => originalStyle === null
    ? target.removeAttribute('style') : target.setAttribute('style', originalStyle);
  let media;
  let disposed = false;
  let frame;
  const refresh = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { if (!disposed) ScrollTrigger.refresh(); });
  };
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('pageshow', refresh);
    window.removeEventListener('load', refresh);
    window.removeEventListener('beforeprint', beforePrint);
    window.removeEventListener('afterprint', afterPrint);
    media?.revert();
    restore();
    instances.delete(container);
  };
  const beforePrint = () => { media?.revert(); restore(); };
  const afterPrint = () => { if (!disposed) { setup(); refresh(); } };
  function setup() {
    media = gsap.matchMedia();
    media.add({
      mobile: `(max-width: ${config.mobileMaxWidth}px)`,
      desktop: `(min-width: ${config.mobileMaxWidth + 1}px)`,
      reduced: '(prefers-reduced-motion: reduce)',
    }, context => {
      restore();
      if (context.conditions.reduced) return;
      let tween;
      try {
        tween = gsap.fromTo(target, {
          scale: context.conditions.mobile ? config.mobileInitialScale : config.initialScale,
          transformOrigin: config.transformOrigin,
        }, {
          scale: config.finalScale,
          ease: config.ease,
          scrollTrigger: {
            trigger: container,
            start: config.start,
            end: config.end,
            scrub: config.scrub,
            invalidateOnRefresh: true,
          },
        });
        // Synchronize restored positions in this task, without a catch-up tween.
        tween.scrollTrigger.refresh();
        tween.scrollTrigger.update();
        tween.progress(tween.scrollTrigger.progress);
      } catch (error) {
        tween?.scrollTrigger?.kill();
        tween?.revert();
        restore();
        console.warn('Scale reveal unavailable; using static image.', error);
      }
      return () => { tween?.scrollTrigger?.kill(); tween?.revert(); restore(); };
    });
  }
  try {
    gsap.registerPlugin(ScrollTrigger);
    setup();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('load', refresh);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    document.fonts?.ready.then(() => { if (!disposed) refresh(); });
    instances.set(container, cleanup);
  } catch (error) {
    cleanup();
    console.warn('Scale reveal initialization failed; using static image.', error);
  }
  return cleanup;
}
