import assert from 'node:assert/strict';
import {createScrollLock} from '../library/interactions/scroll-lock.js';
import {mountArticleGallery} from '../library/gallery/index.js';
import {mountMotion} from '../library/motion/index.js';
const doc={documentElement:{toggleAttribute(key,on){this[key]=on;}}};
const lock=createScrollLock(doc),events=[];
const unsub=lock.subscribe(v=>events.push(v));
const a=lock.acquire(),b=lock.acquire();a();a();assert.equal(lock.locked,true);b();assert.equal(lock.locked,false);
assert.equal(doc.documentElement['data-scroll-locked'],false);assert.equal(events[0],false);unsub();
let mock;
class Lightbox{constructor(options){this.options=options;this.listeners={};mock=this;}on(n,f){this.listeners[n]=f;}init(){}destroy(){this.listeners.destroy();}}
const article={querySelector:()=>({})};
mountArticleGallery(article)();
const dispose=mountArticleGallery(article,{PhotoSwipeLightbox:Lightbox,pswpModule:()=>{},lock});
mock.listeners.beforeOpen();assert.equal(lock.locked,true);dispose();assert.equal(lock.locked,false);
assert.equal(mock.options.gallery,article);assert.equal(mock.options.returnFocus,true);
let released=false;globalThis.window={textMotionBoot:{release(){released=true;}}};
assert.equal(typeof mountMotion({}),'function');assert.equal(released,true);
console.log('PASS: owner lock, idempotent release, gallery absent-runtime fallback / mocked lifecycle, missing-GSAP boot release.');
