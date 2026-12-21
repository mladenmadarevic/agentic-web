// Run from a project with Playwright installed: node qa/portable-qa.mjs http://localhost:8080/ / /work/
import {chromium,firefox,webkit} from 'playwright';
import fs from 'node:fs/promises';
const [base,...routes]=process.argv.slice(2);
if(!base)throw new Error('Provide local preview URL and optional routes.');
const widths=[1920,1440,1280,1024,768,390,320],results=[];
await fs.mkdir('qa/evidence',{recursive:true});
for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 let browser;try{browser=await engine.launch();}catch(e){results.push({name,status:'not run',reason:String(e)});continue;}
 try{for(const route of routes.length?routes:['/'])for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{const response=await page.goto(new URL(route,base).href);await page.evaluate(()=>document.fonts.ready);
   const measurements=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,heading:document.querySelector('h1')?.textContent?.trim(),hidden:[...document.querySelectorAll('[data-motion]')].filter(e=>getComputedStyle(e).opacity==='0').length}));
   const file='qa/evidence/'+name+'-'+route.replace(/[^a-z0-9]/gi,'_')+'-'+width+'.png';await page.screenshot({path:file,fullPage:true});
   results.push({name,version:browser.version(),route,width,height:900,status:response?.ok()&&!errors.length&&!measurements.overflow&&!measurements.hidden&&measurements.heading?'pass':'fail',measurements,errors,file});
  }catch(e){results.push({name,route,width,status:'fail',error:String(e)});}finally{await page.close();}
 }}finally{await browser.close();}
}
await fs.writeFile('qa/evidence/results.json',JSON.stringify({date:new Date().toISOString(),scope:'static reduced-motion smoke checks only; temporal and accessibility checks separate',results},null,2));
if(results.some(r=>r.status==='fail')||!results.some(r=>r.status==='pass'))process.exitCode=1;
