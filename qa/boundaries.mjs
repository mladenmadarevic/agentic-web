import assert from 'node:assert/strict';
const [host,...paths]=process.argv.slice(2);
if(new URL(host).hostname!=='127.0.0.1'||!paths.length)throw Error('Isolated local fixtures required');
for(const path of paths){
 const url=new URL(path,host);
 assert.equal(url.origin,new URL(host).origin);
 for(let i=0;i<2;i++){
  const r=await fetch(url,{redirect:'manual'});
  assert([403,404].includes(r.status),path);
  assert(!r.headers.get('content-type')?.startsWith('image/'));
 }
}
console.log('Denied twice',paths.length);
