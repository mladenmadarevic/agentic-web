import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const base=fs.mkdtempSync(join(tmpdir(),'Independent Project '));
const create=(name,stack,config,ok=true)=>{
 const dest=join(base,name),file=join(base,'settings.json');
 fs.writeFileSync(file,JSON.stringify(config));
 const r=spawnSync(process.execPath,['scripts/init-project.mjs',dest,stack,'ai-first',file]);
 assert.equal(r.status===0,ok,r.stderr.toString());
 return p=>fs.existsSync(join(dest,p));
};
for(const stack of ['vanilla','astro','processwire']){
 const has=create(stack,stack,{primary:'hr',languages:{hr:'Hrvatski'}});
 for(const part of ['optional','library/deployment','library/export','library/motion','library/gallery'])assert(!has(part));
 assert.equal(has('adapters'),stack==='processwire');
 create(stack,stack,{},false);
}
create('bad','vanilla',{content:'cms'},false);
create('wrong','astro',{primary:'hr'},false);
create('unsupported-admin','processwire',{admin:'custom'},false);
const extra=create('hybrid','processwire',{content:'cms-static',editorial:'controlled',deployment:'hostinger'});
for(const item of ['library/export','optional/controlled','library/deployment'])assert(extra(item));
console.log('PASS configuration, disabled features, spaces, collisions and incompatible options');

// Configuration and documentation regression tests.
for (const [i,value] of [null,1,false,'string',[],{token:'do-not-save'},{credentials:{}},{languages:{en:{password:'no'}}},{languages:{en:'https://example.test'}},{motion:1},{deployment:'automatic'},{admin:'tree'},{editorial:'controlled'},{content:'cms-static'}].entries()){
 create('invalid-'+i,'vanilla',value,false);
 assert(!fs.existsSync(join(base,'invalid-'+i)));
}
for(const [name,settings] of Object.entries({policyOnly:{editorial:'controlled'},snapshotOnly:{content:'cms-static'},all:{content:'cms-static',deployment:'hostinger',editorial:'controlled'},native:{}})){
 const has=create(name,'processwire',settings);
 assert.equal(has('qa/controlled.php'),settings.editorial==='controlled');
 assert.equal(has('library/export/package-lock.json'),settings.content==='cms-static');
 assert.equal(has('library/deployment/static/README.md'),settings.deployment==='hostinger');
 assert(!has('library/export/node_modules'));
}
for(const name of fs.readdirSync(base).filter(x=>fs.statSync(join(base,x)).isDirectory())){
 const root=join(base,name),read=p=>fs.readFileSync(join(root,p),'utf8');
 for(const doc of ['LICENSE','library/README.md','NOTICES.md','VALIDATION.md','library/licenses/playwright/LICENSE','agent-docs/workflow.md'])assert(fs.existsSync(join(root,doc)),doc);
 for(const doc of ['AGENTS.md','README.md',...fs.readdirSync(join(root,'agent-docs')).map(x=>'agent-docs/'+x)]){
  for(const [ref] of read(doc).matchAll(/[\w./-]+\.md\b/g)){
   assert(['','project','agent-docs'].some(dir=>fs.existsSync(join(root,dir,ref))),doc+' '+ref);
  }
 }
 if(!fs.existsSync(join(root,'adapters/processwire')))continue;
 assert.equal(spawnSync('git',['init','-q'],{cwd:root}).status,0);
 for(const path of ['site/config.php','site/config-dev.php','site/assets/files/42/a.jpg','private/settings.php','backups/a.tgz','sql/a.sql.gz','logs/a.log','.env.local']){
  assert.equal(spawnSync('git',['check-ignore','-q',path],{cwd:root}).status,0,path);
 }
}
console.log('PASS invalid input, guide references, optional profiles and git exclusions');