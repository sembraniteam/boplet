import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pathToBezier} from '../src/avatar/lottie-path.ts';
import {sampleTrack} from '../src/avatar/animation-timing.ts';

test('vector conversion preserves closed curves and rejects incomplete geometry',()=>{
 const path=pathToBezier('M0 0 C20 0 20 20 0 0 Z');
 assert.equal(path.c,true);
 assert.deepEqual(path.v,[[0,0]]);
 assert.deepEqual(path.i,[[20,20]]);
 assert.deepEqual(path.o,[[20,0]]);
 assert.deepEqual(pathToBezier('M0 0 Q3 6 9 0').o,[[2,4],[0,0]]);
 assert.throws(()=>pathToBezier('M0'),/Invalid path coordinate/);
 assert.throws(()=>pathToBezier('Q3 6 9 0'),/starting point/);
 assert.throws(()=>pathToBezier('m0 0'),/Unsupported path command/);
});

test('sampling empty and bounded animation tracks returns stable poses',()=>{
 assert.deepEqual(sampleTrack([],0),[]);
 assert.deepEqual(sampleTrack([[2,1,2],[6,3,4]],0),[1,2]);
 assert.deepEqual(sampleTrack([[2,1,2],[6,3,4]],7),[3,4]);
 assert.deepEqual(sampleTrack([[2,1,2],[6,3]],4).map(n=>Number(n.toFixed(5))),[2,2]);
});
