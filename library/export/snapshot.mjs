import {checkRendered} from './rendered.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,renameSync,existsSync,mkdtempSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {eligible,validate} from '../core/content.mjs';
export const digest=data=>createHash('sha256').update(data).digest('hex');
function stable(v){return Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v}
export function candidate(rows,assets,config){
 validate(rows,config);
 const files={};
 for(const a of assets){
  if(!eligible(a)||!/^assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|webp|jpg|css|js|woff2|mp4)$/.test(a.path)||files[a.path]||!Buffer.isBuffer(a.bytes))throw Error('Restricted or duplicate asset');
  files[a.path]=digest(a.bytes);
 }
 const pages=rows.map(r=>{
  if(!eligible(r)||!config.locales.includes(r.lang)||!r.html||r.assets?.some(k=>!files[k]))throw Error('Ineligible page');
  checkRendered(r,files,config);
  return {id:r.id,path:r.path,lang:r.lang,html:r.html};
 });
 if(!pages.some(x=>x.path==='/'))throw Error('Missing home');
 return JSON.stringify(stable({version:1,pages,files}))+'\n';
}
export function build(raw,pin,read,target){
 if(pin.approved!==true||digest(raw)!==pin.sha256||existsSync(target))throw Error('Approval or destination');
 const {version,pages,files}=JSON.parse(raw);
 if(version!==1)throw Error('Schema');
 mkdirSync(dirname(target),{recursive:true});
 const tmp=mkdtempSync(target+'.partial-');
 const emit=(p,b)=>{mkdirSync(dirname(p),{recursive:true});writeFileSync(p,b,{flag:'wx'})};
 for(const [name,sum] of Object.entries(files)){
  if(!/^assets\/[\w/-]+\.[a-z0-9]+$/.test(name))throw Error('Path');
  const bytes=read(name);if(digest(bytes)!==sum)throw Error('Asset checksum');
  emit(join(tmp,name),bytes);
 }
 for(const page of pages){
  if(!/^\/(?:[a-z0-9-]+\/)*$/.test(page.path))throw Error('Path');
  emit(join(tmp,page.path,'index.html'),page.html);
 }
 renameSync(tmp,target);
}
