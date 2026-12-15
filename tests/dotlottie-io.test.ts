import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {init} from '@lottiefiles/dotlottie-io/web';
import {lottie} from '../src/avatar/boplet-render.ts';
import {fromSearch} from '../src/avatar/boplet-state.ts';
import worker from './built-worker.ts';

function compareAnimation(actual: unknown, expected: unknown, path='$'): void {
 if(typeof expected==='number'){
  assert.ok(typeof actual==='number'&&Math.abs(actual-expected)<1e-12,path);
 }else if(expected!==null&&typeof expected==='object'){
  assert.ok(actual!==null&&typeof actual==='object',path);
  assert.equal(Array.isArray(actual),Array.isArray(expected),path);
  const entries=Object.entries(expected);
  assert.deepEqual(Object.keys(actual).sort(),Object.keys(expected).sort(),path);
  for(const [key,value] of entries)compareAnimation((actual as Record<string,unknown>)[key],value,path+'.'+key);
 }else assert.equal(actual,expected,path);
}

test('production serves the official WASM and dotLottie preserves the generated animation', async()=>{
 const assets=await readdir(new URL('../dist/client/assets/',import.meta.url));
 const asset=assets.find(name=>name.startsWith('dotlottie-io')&&name.endsWith('.wasm'));
 assert.ok(asset,'packaged WASM');
 const response=await worker.fetch(new Request('https://boplet.test/assets/'+asset));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('Content-Type'),'application/wasm');
 const expected=await readFile(createRequire(import.meta.url).resolve('@lottiefiles/dotlottie-io/dotlottie-io.wasm'));
 assert.deepEqual(Buffer.from(await response.clone().arrayBuffer()),expected);
 const {DotLottie,DotLottieBuilder}=await init(response);
 const json=lottie(fromSearch(new URLSearchParams('seed=Miles&mode=color&frame=circle&headwear=santa-hat&motion=surprise')));
 const builder=new DotLottieBuilder();
 try{
  builder.generator('Boplet');
  builder.version('2');
  builder.addAnimation('avatar',JSON.stringify(json),undefined);
  builder.initialAnimation('avatar');
  const archive=builder.build();
  try {
   const reopened=DotLottie.fromBytes(archive.toBytes());
   try {
    assert.deepEqual(reopened.animationIds(),['avatar']);
    assert.equal(reopened.getInitialAnimationId(),'avatar');
    assert.equal(JSON.parse(reopened.getManifestJson()).version,'2');
    // The Rust JSON encoder can change the last floating-point digit.
    const animation = reopened.getAnimationJson('avatar');
    assert(animation);
    compareAnimation(JSON.parse(animation),json);
   }finally{reopened.free();}
  }finally{archive.free();}
 }finally{builder.free();}
});
