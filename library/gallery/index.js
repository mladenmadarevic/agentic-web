// Supply locally installed PhotoSwipe constructors/modules. Native href fallback if absent.
export function mountArticleGallery(article,{PhotoSwipeLightbox,pswpModule,lock,options={}}={}){
  if(!article||!PhotoSwipeLightbox||!pswpModule||!article.querySelector('[data-gallery] a[data-pswp-width][data-pswp-height]'))return ()=>{};
  const instance=new PhotoSwipeLightbox({...options,gallery:article,children:'[data-gallery] a[data-pswp-width][data-pswp-height]',pswpModule,returnFocus:true});
  let release;
  instance.on('openingAnimationEnd',()=>article.dispatchEvent(new CustomEvent('gallery:ready',{bubbles:true})));
  instance.on('beforeOpen',()=>{release?.();release=lock?.acquire();});
  instance.on('destroy',()=>{release?.();release=null;});
  instance.init();
  return ()=>{instance.destroy();release?.();release=null;};
}
