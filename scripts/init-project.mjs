import { mkdir, cp, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [target, stack, mode = 'ai-first', ...extra] = process.argv.slice(2);
if (!target || !['vanilla','astro','processwire'].includes(stack) || !['ai-first','greenfield','design-first','existing-website'].includes(mode) || extra.length>1) {
  console.error('Usage: node scripts/init-project.mjs <new-directory> <vanilla|astro|processwire> [ai-first|greenfield|design-first|existing-website] [options.json]'); process.exit(1);
}
import {options} from './options.mjs';
const features=options(stack,extra[0]);
const dest = resolve(target);
try { await stat(dest); throw new Error('Destination already exists; choose a new directory. No files overwritten.'); }
catch (err) { if (err.code !== 'ENOENT') { console.error(err.message); process.exit(1); } }
await mkdir(dest, {recursive:true});
await cp(join(root,'AGENTS.md'),join(dest,'AGENTS.md'));
await cp(join(root,'agent-docs'),join(dest,'agent-docs'),{recursive:true});
await cp(join(root,'templates'),join(dest,'project'),{recursive:true});
await writeFile(join(dest,'project/features.json'),JSON.stringify(features,null,2));
const copy=async name=>cp(join(root,name),join(dest,name),{recursive:true,filter:path=>!path.split(/[\\/]/).includes('node_modules')});
for(const doc of ['LICENSE','library/README.md','library/licenses','NOTICES.md','VALIDATION.md','ARCHITECTURE.md','KNOWN-LIMITATIONS.md'])await copy(doc);
if(features.editorial==='controlled'||features.content==='cms-static'||features.deployment==='hostinger')await copy('optional/README.md');

for(const name of ['core','package.json','interactions',...(features.motion?['motion']:[]),...(features.gallery?['gallery']:[]),...(features.content==='cms-static'?['export']:[]),...(features.deployment==='hostinger'?['deployment']:[])])await copy('library/'+name);
if(stack==='processwire'){
 await copy('adapters/processwire');
 if(features.editorial==='controlled')await copy('optional/controlled');
}
await mkdir(join(dest,'qa'),{recursive:true});
for (const name of ['portable-qa.mjs','browser.mjs','model.mjs',...(features.motion&&features.gallery?['module-smoke.mjs']:[]),...(stack==='processwire'?['migration.php','boundaries.mjs',...(features.editorial==='controlled'?['controlled.php']:[])]:[]),...(features.content==='cms-static'?['export.mjs','snapshot-negative.mjs']:[])]) await cp(join(root,'qa',name),join(dest,'qa',name));
await cp(join(root,'PROJECT-README.md'),join(dest,'README.md'));
const config = join(dest,'project/config.md');
await writeFile(config,(await readFile(config,'utf8')).replace('[vanilla / astro / processwire]',stack).replace('[ai-first / greenfield / design-first / existing-website]',mode));
const phase = {'ai-first':'Discovery',greenfield:'Discovery', 'design-first':'Design intake', 'existing-website':'Existing website audit'}[mode];
const action = {'ai-first':'Start discovery with AI-first per-page design.',greenfield:'Start discovery.', 'design-first':'Start design intake using my existing design.', 'existing-website':'Start a read-only existing website audit.'}[mode];
const status = join(dest,'project/status.md');
await writeFile(status,(await readFile(status,'utf8')).replace('Current phase: Discovery',`Current phase: ${phase}`).replace('Start discovery.',action));
if(mode !== 'existing-website') {
await cp(join(root,'starters',stack),dest,{recursive:true});
const entry=join(dest,{vanilla:'index.html',astro:'src/pages/index.astro',processwire:'site/templates/agentic-example.php'}[stack]);
await writeFile(entry,(await readFile(entry,'utf8')).replace('lang="en"','lang="'+features.primary+'"'));
const assets = stack === 'astro' ? join(dest,'src') : stack === 'processwire' ? join(dest,'site/templates/assets') : join(dest,'assets');
await mkdir(assets,{recursive:true});
await cp(join(root,'starters/shared/css'),join(assets,stack==='astro'?'styles':'css'),{recursive:true});
await cp(join(root,'starters/shared/js'),join(assets,stack==='astro'?'scripts':'js'),{recursive:true});
}
const ignores=['node_modules/','dist/','.astro/','.env','.env.*','!.env.example','.DS_Store','*.log','*.key','*.pem','secrets/','private/','backup/','backups/','*.sql','*.sql.*','*.dump','*.bak','qa/evidence/'];
if(stack==='processwire')ignores.push('site/config.php','site/config-*.php','site/assets/','site/install/','site/config*.php','site/config/','site/assets-*','*.sqlite*','*.db','*.sql*','*.tgz','*.7z','*.log.*','*.p12','*.pfx','*.backup','*.dump.*','*.tar','*.tar.gz','*.zip','logs/','dumps/','restricted/','*.ini');
await writeFile(join(dest,'.gitignore'),ignores.join('\n')+'\n');
console.log(`Created ${stack} scaffold at ${dest}. Open in Codex and say: ${action}`);
if(mode !== 'existing-website' && stack==='astro') console.log('Astro is not installed. Have Codex inspect current Astro setup requirements and add approved dependencies and config before build.');
if(mode !== 'existing-website' && stack==='processwire') console.log('ProcessWire is not installed. Integrate scaffold into a separate installed CMS after reviewing template conventions.');