import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// For this offline fixture, scripts stay disabled regardless of launcher settings.
function installEnv(){
 return Object.fromEntries(Object.entries(process.env).filter(([key])=>!/^npm_config_allow[_-]scripts$/i.test(key)));
}

test('consumer can install the tarball offline and type-check its public imports',async()=>{
 const cwd=await mkdtemp(join(tmpdir(),'boplet-consumer-'));
 try {
  const tarball=fileURLToPath(new URL('../dist/client/downloads/boplet-avatars-1.2.4.tgz',import.meta.url));
  const tsc=fileURLToPath(new URL('../node_modules/typescript/bin/tsc',import.meta.url));
  await writeFile(join(cwd,'package.json'),'{"type":"module","private":true}');
  await writeFile(join(cwd,'consumer.ts'),`declare const process: {stdout:{write(value:string):void}};
import {createAvatar, createDotLottie, type SvgOptions} from 'boplet-avatars';
const opts: SvgOptions = {seed:'Jordan',frame:'circle',idPrefix:'user-42'};
process.stdout.write(JSON.stringify([createAvatar(opts).includes('boplet-user-42-mask'), createDotLottie({seed:'Jordan'}).size > 0]));`);
  execFileSync('npm',['install','--offline','--ignore-scripts','--no-audit','--no-fund','--cache',join(cwd,'.cache'),tarball],{cwd,timeout:20000,env:installEnv()});
  execFileSync(process.execPath,[tsc,'--strict','--noEmit','--module','nodenext','--target','es2022','consumer.ts'],{cwd,timeout:20000});
  const result=execFileSync(process.execPath,['consumer.ts'],{cwd,encoding:'utf8',timeout:20000});
  assert.deepEqual(JSON.parse(result),[true,true]);
 } finally {await rm(cwd,{recursive:true,force:true});}
});
