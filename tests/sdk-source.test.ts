import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAvatar,createLottie,createDotLottie,catalog} from '../sdk/index.ts';

test('SDK renders every format and validates its TypeScript entry without a bundle',()=>{
 const opts={seed:'Mira',frame:'circle',motion:'surprise'} as const;
 assert.match(createAvatar(),/<svg /);
 assert.match(createAvatar({...opts,animation:true,size:256,idPrefix:'card-1'}),/boplet-card-1-mask/);
 assert.match(createAvatar({...opts,idPrefix:undefined}),/portrait-mask/);
 assert.equal(Object.getOwnPropertyDescriptor(createLottie(opts),'op')?.value,120);
 assert.equal(createDotLottie(opts).type,'application/zip');
 assert.equal(catalog.apiPath,'/api/v1/boplet');
 assert.throws(()=>createAvatar({size:9999}),/size/);
 assert.throws(()=>createAvatar({idPrefix:'not an ID'}),/Invalid avatar ID prefix/);
 assert.throws(()=>createAvatar({seed:'😃'.repeat(300)}),/Query string is too long/);
});
