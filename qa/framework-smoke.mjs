// Run from framework root with Playwright installed. Optional PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE for local environments.
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer(async(req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  try{const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']}:{});
 const url='http://127.0.0.1:'+server.address().port+'/playground/index.html';
 for(const width of [1440,390,320]) for(const javaScriptEnabled of [true,false]){
  const page=await browser.newPage({viewport:{width,height:900},javaScriptEnabled,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url);await page.locator('h2').waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.equal(await page.locator('h2').evaluate(e=>getComputedStyle(e).opacity),'1');
  if(javaScriptEnabled){
   await page.locator('#scale').fill('0.8');await page.locator('#apply').click();
   assert.match(await page.locator('#config').textContent(),/"initialScale": 0.8/);
   assert.match(await page.locator('#status').textContent(),/not installed/);
   assert.deepEqual(errors,[]);
  }
  await page.close();
 }
 const page=await browser.newPage();
 await page.goto(url);
 const checks=await page.evaluate(async()=>{
  const {createScrollLock}=await import('../library/interactions/scroll-lock.js');
  const {mountDialog}=await import('../library/interactions/dialog.js');
  const {mountArticleGallery}=await import('../library/gallery/index.js');
  const lock=createScrollLock(),a=lock.acquire(),b=lock.acquire();a();
  const nested=lock.locked&&document.documentElement.hasAttribute('data-scroll-locked');b();
  const button=document.createElement('button'),dialog=document.createElement('dialog');
  button.textContent='Open';dialog.innerHTML='<button autofocus>Close</button>';document.body.append(button,dialog);button.focus();
  const adapter=mountDialog(dialog,{lock});adapter.open(button);const opened=dialog.open&&lock.locked;
  adapter.close();await new Promise(r=>dialog.addEventListener('close',r,{once:true}));
  const closed=!dialog.open&&!lock.locked&&document.activeElement===button;adapter.destroy();
  const article=document.createElement('article');
  article.innerHTML='<div data-gallery><a href="/photo.jpg" data-pswp-width="100" data-pswp-height="100">Photo</a></div>';
  document.body.append(article);mountArticleGallery(article)();const fallback=article.querySelector('a').getAttribute('href')==='/photo.jpg';
  let mock;
  class Lightbox {constructor(o){this.options=o;this.events={};mock=this;}on(n,f){this.events[n]=f;}init(){}destroy(){this.events.destroy();}}
  const dispose=mountArticleGallery(article,{PhotoSwipeLightbox:Lightbox,pswpModule:()=>{},lock});
  mock.events.beforeOpen();const gallery=lock.locked&&mock.options.gallery===article;dispose();
  return {nested,opened,closed,fallback,gallery,released:!lock.locked};
 });
 assert.ok(Object.values(checks).every(Boolean),JSON.stringify(checks));
 console.log('Chromium '+browser.version()+': 6 static playground cases (JS/reduced motion and no JS), config updates, nested lock, native dialog focus/restoration, gallery native fallback and mocked lifecycle passed.');
 await page.close();
}finally{await browser?.close();await new Promise(r=>server.close(r));}
