import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

test('consumer can install the SDK folder offline with Yarn and type-check its public imports',async()=>{
 const cwd=await mkdtemp(join(tmpdir(),'boplet-consumer-'));
 try {
  const sdkFolder=fileURLToPath(new URL('../dist/sdk',import.meta.url));
  const tsc=fileURLToPath(new URL('../node_modules/typescript/bin/tsc',import.meta.url));
  await writeFile(join(cwd,'package.json'),'{"type":"module","private":true}');
  await writeFile(join(cwd,'consumer.ts'),`declare const process: {stdout:{write(value:string):void}};
import {createAvatar, createDotLottie, type SvgOptions} from 'boplet-avatars';
globalThis.fetch = () => { throw new Error('SDK tried to make a network request'); };
const opts: SvgOptions = {seed:'Jordan',frame:'circle',idPrefix:'user-42'};
process.stdout.write(JSON.stringify([createAvatar(opts).includes('boplet-user-42-mask'), createDotLottie({seed:'Jordan'}).size > 0]));`);
  execFileSync('yarn',['add','--offline','--ignore-scripts','--non-interactive','--cache-folder',join(cwd,'.cache'),'file:'+sdkFolder],{cwd,timeout:20000});
  execFileSync(process.execPath,[tsc,'--strict','--noEmit','--module','nodenext','--target','es2022','consumer.ts'],{cwd,timeout:20000});
  const result=execFileSync(process.execPath,['consumer.ts'],{cwd,encoding:'utf8',timeout:20000});
  assert.deepEqual(JSON.parse(result),[true,true]);
 } finally {await rm(cwd,{recursive:true,force:true});}
});
