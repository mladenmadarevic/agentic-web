import {parse} from 'parse5';

export function checkRendered(row,files,config){
 const errors=[];
 const doc=parse(row.html,{sourceCodeLocationInfo:true,onParseError:e=>{
  if(e.code!=='missing-doctype')errors.push(e.code);
 }});
 if(errors.length)throw Error('Invalid HTML: '+errors[0]);
 const origin=config.origin||'https://offline.invalid';
 const base=new URL(row.path,origin);
 let robots=0;
 const directives=new Set();
 function requireFile(value){
  const raw=value.trim();
  if(!raw)throw Error('Empty resource');
  if(raw.startsWith('#'))return;
  const url=new URL(raw,base);
  if(url.protocol==='data:')return;
  if(!['https:','http:'].includes(url.protocol))throw Error('Unsupported resource');
  if(url.origin!==base.origin){
   if(!config.origin)throw Error('Set origin for absolute resources');
   return;
  }
  const name=decodeURIComponent(url.pathname.slice(1));
  if(!Object.hasOwn(files,name))throw Error('Resource missing from approved manifest: '+name);
 }
 function css(text){
  for(const match of text.matchAll(/(?:url\(\s*|@import\s+)(?:"([^"]+)"|'([^']+)'|([^\s)]+))/gi))requireFile(match[1]||match[2]||match[3]);
 }
 function walk(node){
  const tag=node.tagName;
  const a=Object.fromEntries((node.attrs||[]).map(x=>[x.name,x.value]));
  const name=(a.name||'').trim().toLowerCase();
  if(tag==='base')throw Error('Base URL overrides unsupported');
  if(tag==='meta'&&(name==='robots'||/bot(?:-|$)|^slurp$/.test(name))){
   const tokens=(a.content||'').toLowerCase().trim().split(/[,\s]+/);
   for(const t of tokens)directives.add(t);
   if(directives.has('follow')&&directives.has('nofollow'))throw Error('Conflicting follow directives');
   if(node.parentNode?.tagName!=='head'||node.namespaceURI!=='http://www.w3.org/1999/xhtml'||tokens.some(t=>['index','all'].includes(t))||tokens.includes('follow')&&tokens.includes('nofollow'))throw Error('Conflicting robots metadata');
   if(name==='robots'){
    if(++robots!==1||!tokens.includes('noindex'))throw Error('Expected one noindex robots tag');
   }
  }
  for(const key of ['src','poster'])if(key in a)requireFile(a[key]);
  if(tag==='object'&&a.data)requireFile(a.data);
  if((['image','use'].includes(tag)||tag==='link'&&/\b(stylesheet|icon|preload|modulepreload|manifest|prefetch)\b/i.test(a.rel))&&a.href)requireFile(a.href);
  if(tag==='meta'&&/^(og:(image|video|audio)(:url|:secure_url)?|twitter:image(:src)?)$/i.test(a.property||name))requireFile(a.content||'');
  for(const key of ['srcset','imagesrcset'])if(key in a){
   for(const item of a[key].split(','))requireFile(item.trim().split(/\s+/)[0]);
  }
  if(a.style)css(a.style);
  if(tag==='style')css(node.childNodes.map(n=>n.value).join(''));
  for(const child of node.childNodes||[])walk(child);
 }
 walk(doc);
 if(robots!==1)throw Error('Missing robots metadata in head');
}
