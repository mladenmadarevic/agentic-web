import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
import {resolve,sep,extname} from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const [base,...paths]=process.argv.slice(2);
let server,origin;
if(base.startsWith('http://127.0.0.1:'))origin=new URL(base).origin;
else {
 const root=resolve(base);
 server=createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+u+(u.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
  res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));origin='http://127.0.0.1:'+server.address().port;
}
const b=await chromium.launch();
try{
 for(const path of paths)for(const width of [390,1280]){
  const p=await b.newPage({viewport:{width,height:800},reducedMotion:width===390?'reduce':'no-preference'});
  await p.addInitScript(()=>{
    document.addEventListener('gallery:ready',()=>window.opened=true);
  });
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.shifts=[];
   new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.shifts.push(e.value)})).observe({type:'layout-shift'});
   window.points=[];
   function measure(){
    const h=document.querySelector('h1');
    if(h&&window.points.length<130){
     const range=document.createRange(),walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),xs=[];
     while(walker.nextNode()){
      const n=walker.currentNode;
      for(let i=0;i<n.length;i++)if(n.data[i].trim()){range.setStart(n,i);range.setEnd(n,i+1);xs.push(range.getBoundingClientRect().left)}
     }
     if(xs.length)window.points.push(xs);
    }
    if(window.points.length<130)requestAnimationFrame(measure);
   }
   measure();
  });
  assert.equal((await p.goto(origin+path)).status(),200);
  await p.waitForTimeout(2200);
  const info=await p.evaluate(()=>{
   const h=document.querySelector('h1');
   const last=window.points.at(-1);
   return {ok:document.documentElement.scrollWidth<=innerWidth&&document.querySelectorAll('h1').length===1&&!!document.querySelector('main')&&!!document.title&&!!document.querySelector('meta[name=description]')?.content&&!!document.querySelector('link[rel=canonical]')&&getComputedStyle(h).opacity==='1',
    drift:Math.max(...window.points.filter(a=>a.length===last.length).map(a=>Math.max(...a.map((x,i)=>Math.abs(x-last[i]))))),
    shifts:window.shifts,links:[...document.links].filter(a=>a.origin===location.origin).map(a=>a.href),
    schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent)['@type'])};
  });
  console.log(path,width,info.drift,info.shifts,info.schema,errors);
  assert(info.ok&&info.drift<2&&errors.length===0&&info.schema.every(Boolean));
  if(await p.locator('[data-gallery],.gallery__stage').count())assert.deepEqual(info.shifts,[]);
  for(const href of info.links)assert((await p.request.get(href)).ok(),href);
  if(process.env.QA_PHOTOSWIPE==='1'&&await p.locator('[data-gallery] a').count()>1){
    const first=p.locator('[data-gallery] a').first();
    await first.click();await p.waitForFunction(()=>window.opened===true,null,{timeout:5000});
    await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>window.pswp.currIndex===1);
    await p.keyboard.press('Escape');await p.locator('.pswp').waitFor({state:'detached'});
  }
  await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')});
  const violations=await p.evaluate(async()=> (await axe.run()).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id));
  assert.deepEqual(violations,[]);await p.close();
 }
}finally{await b.close();server?.close()}
