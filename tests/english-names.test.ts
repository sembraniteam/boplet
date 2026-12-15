import assert from 'node:assert/strict';
import {randomEnglishName} from '../src/avatar/english-names.ts';
import {seeded,randomisedPortrait} from '../src/avatar/boplet-state.ts';
import {scene} from '../src/avatar/boplet-render.ts';
let previous='';
for(let i=0;i<90;i++){
 const name=randomEnglishName(previous);
 assert.match(name,/^[A-Z][a-z]+ [A-Z][a-z]+$/);
 assert.notEqual(name,previous);
 assert.deepEqual(seeded(name),seeded(name));
 assert.ok(!scene(randomisedPortrait(name)).some(l=>/headphone/i.test(l.name)));
 previous=name;
}
console.log('English human-name shuffle and repeatable avatar seeds verified.');
