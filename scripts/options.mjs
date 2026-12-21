import {readFileSync} from 'node:fs';
const plain=x=>x!==null&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
export function options(stack,file){
 const pw=stack==='processwire';
 const raw=file!==undefined?JSON.parse(readFileSync(file,'utf8')):{};
 const defaults={content:pw?'cms':'static',languages:{en:'English'},primary:'en',editorial:'simple',admin:'native',deployment:'manual',motion:false,gallery:false};
 if(!plain(raw)||Object.keys(raw).some(k=>!Object.hasOwn(defaults,k)))throw Error('Expected a plain object with supported project options only');
 const c={...defaults,...raw};
 if(!plain(c.languages)||typeof c.primary!=='string'||!Object.hasOwn(c.languages,c.primary))throw Error('Invalid language map');
 for(const [code,label] of Object.entries(c.languages)){
  if(!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(code)||typeof label!=='string'||!/^\p{L}[\p{L}\p{M} .?'()-]{0,62}$/u.test(label)||label.trim()!==label||/[A-Za-z]{30}/.test(label))throw Error('Expected short public language labels');
 }
 if(!(pw?['cms','cms-static']:['static']).includes(c.content)||!(pw?['simple','controlled']:['simple']).includes(c.editorial)||!(c.admin==='native')||!(c.content==='cms'?['manual']:['manual','hostinger']).includes(c.deployment)||[c.motion,c.gallery].some(v=>typeof v!=='boolean'))throw Error('Incompatible configuration');
 return c;
}