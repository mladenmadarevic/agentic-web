import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {candidate,build,digest} from '../library/export/snapshot.mjs';
import {seo,discovery} from '../library/core/content.mjs';
const [base,lang,...paths]=process.argv.slice(2);
if(!base.startsWith('http://127.0.0.1:')||!lang||!paths.length)throw Error('Use isolated loopback and approved test paths only');
const rows=[];
for(const path of paths){
 const url=new URL(path,base);assert.equal(url.origin,new URL(base).origin);
 const res=await fetch(url,{redirect:'error'});
 assert.equal(res.status,200);
 const html=await res.text();
 assert(html.includes('lang="'+lang+'"')&&html.includes('noindex'));
 rows.push({id:path,path,lang,title:html.match(/<title>(.+?)<\/title>/)[1],description:html.match(/name="description" content="(.+?)"/)[1],html,approved:true,public:true,draft:false,published:true});
}
const config={languages:{[lang]:lang},locales:[lang],origin:'https://demo.example'};
const assets=[{path:'assets/test.css',bytes:Buffer.from('body{}'),approved:true,public:true,published:true,draft:false}];
const raw=candidate(rows,assets,config);
const pin={sha256:digest(raw),approved:true}; // disposable test approval only
const dir=mkdtempSync(join(tmpdir(),'awf-export-'));
const read=()=>assets[0].bytes;
for(const target of ['a','b']){
 build(raw,pin,read,join(dir,target));
 for(const row of rows)assert.equal(readFileSync(join(dir,target,row.path,'index.html'),'utf8'),row.html);
}
for(const change of [{draft:true},{published:false},{approved:false},{public:false},{lang:'zz'}])
 assert.throws(()=>candidate([{...rows[0],...change}],assets,config));
assert.throws(()=>candidate(rows,[{...assets[0],public:false}],config));
assert.throws(()=>build(raw+' ',pin,read,join(dir,'bad')));
assert.throws(()=>build(raw,{...pin,approved:false},read,join(dir,'bad')));
assert.throws(()=>build(raw,pin,()=>Buffer.from('wrong'),join(dir,'bad')));
assert(!existsSync(join(dir,'bad')));
assert.equal(discovery(rows,config).sitemap,null);
assert(!seo(rows[0],rows,config).includes('hreflang'));
console.log('PASS guest HTML / two offline builds / denied revisions',rows.length,pin.sha256);
