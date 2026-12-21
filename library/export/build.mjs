import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {build} from './snapshot.mjs';
const [raw,policy,assetRoot,out]=process.argv.slice(2);
if(!out)throw Error('Usage: node build.mjs snapshot.json approval.json root new-output');
build(readFileSync(raw),JSON.parse(readFileSync(policy)),name=>readFileSync(join(assetRoot,name)),out);
