import assert from 'node:assert/strict';
import {presets,presetAt,seeded,fromSearch,studioFromSearch,shareQuery,svg,motionChoices,choicesFor,isField} from '../src/avatar/front-state.ts';
import {scene,lottie} from '../src/avatar/front-ink.ts';
import {dotLottie} from '../src/avatar/dotlottie.ts';
import {expectDefined as defined} from './expect-defined.ts';
import type {InkLayer, PortraitSpec, PortraitState} from '../src/avatar/portrait-types.ts';

const modes = ['ink','color'] as const;
const frameShapes = ['square','rounded','circle'] as const;
const layerNamed = (layers: InkLayer[], name: string) => defined(layers.find(layer=>layer.name===name),name);
const pathAt = (layer: InkLayer, index=0) => defined(layer.paths[index],layer.name+' path '+index);
const animatedLayers = (portrait: Partial<PortraitSpec>) => defined(lottie(portrait).assets[0],'animation asset').layers;
const ids=motionChoices.map(m=>m.id);
assert.deepEqual(ids,['curious','delight','surprise']);
assert.deepEqual(seeded('Jordan Lee'),seeded('Jordan Lee'));
assert.notDeepEqual(seeded('Jordan Lee'),seeded('Ellis Wade'));
for(const i of presets.keys())for(const mode of modes)for(const m of ids){
 const o: PortraitState={...presetAt(i),mode,bg:'#CFB3FF',motion:m,transparent:true,frame:'rounded',skinTone:2,hairTone:4,outfitTone:1};
 assert.deepEqual(fromSearch(shareQuery(o)),o);
 const staticSvg=svg(o,false,1024,57), moving=svg(o,true,1024);
 assert(!staticSvg.includes('animateTransform')&&moving.includes('animateTransform'));
 assert(!moving.includes('#CFB3FF'));assert(svg({...o,transparent:false},true).includes('#CFB3FF'));
 assert(!moving.includes('NaN'));assert(!moving.includes('undefined'));
 const model=lottie(o), layers=animatedLayers(o), head=defined(layers.find(l=>l.nm==='Head'));
 assert(head.ks.r.a||head.ks.p.a);
 assert.equal(defined(layers.find(l=>l.nm==='Eyes')).parent,head.ind);
 assert((await dotLottie(model).arrayBuffer()).byteLength>1000);
 if(o.wear)assert.equal((pathAt(layerNamed(scene(o),'Glasses')).d.match(/M/g)??[]).length,1);
}
for(const beard of [1,2]){
 const o={...presetAt(2),beard};
 const s=scene(o),face=pathAt(layerNamed(s,'Face')).d, jaw=defined(face.split(/ L\d+ \d+ /).at(-1)).slice(0,-2).trim();
 assert(pathAt(layerNamed(s,'Beard')).d.endsWith(jaw+' Z'));
}
assert(!isField('presentation'));
assert(!shareQuery(presetAt(7)).has('presentation'));
assert.equal(fromSearch(new URLSearchParams('seed=Miles&headwear=1')).headwear,1);
assert.deepEqual(
 studioFromSearch(new URLSearchParams('seed=Amal&presentation=feminine&headwear=1')),
 studioFromSearch(new URLSearchParams('seed=Amal&headwear=1'))
);
assert.equal(fromSearch(new URLSearchParams('seed=Amal&headwear=0')).headwear,0);
assert.equal(presetAt(2).headwear,0);
const shots=ids.map(m=>svg({...presetAt(0),motion:m},false,320,31));assert.equal(new Set(shots).size,3);
console.log('Front Ink: all three motion programs, 48 preset/mode/motion combinations, share links and animation formats verified.');
const parts={hairHex:'#83472D',beardHex:'#47332A',skinHex:'#E7BEA0',browHex:'#64514D',shirtHex:'#396FE2'};
for(const frame of frameShapes){
 const custom: PortraitState={...presetAt(2),...parts,frame,mode:'color'};
 assert.deepEqual(fromSearch(shareQuery(custom)),custom);
 const rendered=scene(custom), get=(name: string)=>layerNamed(rendered,name);
 for(const [layer,hex] of [['Hair',parts.hairHex],['Beard',parts.beardHex],['Face',parts.skinHex],['Brows',parts.browHex],['Shirt',parts.shirtHex]] as const)
  assert(get(layer).paths.some(p=>p.fill===hex),layer);
 assert(pathAt(get('Shirt')).d.includes('L208 272'));
 assert(get('Beard').paths.some(p=>p.width<1&&p.d.startsWith('M91 134')));
 assert(!svg({...custom,mode:'ink'},true).includes(parts.beardHex));
 assert(!svg({...custom,mode:'ink'},true).includes(parts.shirtHex));
 assert(lottie(custom).assets[0]?.layers.some(l=>l.nm==='Beard')??frame==='square');
}
console.log('All five custom colours round-trip independently; ink ignores character overrides and torso remains anchored.');
for(const mode of modes)for(const skinHex of ['#563B2F','#CB9877','#F8DEC1']){
 const o={...presetAt(7),mode,motion:'delight' as const,skinHex,shirtHex:'#38655D',headwearHex:'#9F6375'};
 assert.equal(fromSearch(shareQuery(o)).headwearHex,o.headwearHex);
 const p=scene(o),get=(name: string)=>layerNamed(p,name);
 assert(get('Mouth').paths.some(x=>x.fill==='#FFFFFF'));
 assert(!get('Mouth').paths.some(x=>x.fill===skinHex));
 for(const layer of ['Hijab front','Hijab back'])assert.equal(pathAt(get(layer)).fill,mode==='ink'?'#191919':o.headwearHex);
 assert.equal(pathAt(get('Shirt')).fill,mode==='ink'?'#FFFFFF':o.shirtHex);
 assert(animatedLayers(o).some(l=>l.nm==='Mouth'&&l.shapes?.some(s=>s.it.some(x=>x.ty==='fl'&&'c' in x&&x.c?.k.every(n=>n===1)))));
}
console.log('Teeth remain white across skin tones; separate headwear colour round-trips, and Ink remains monochrome.');
for(const mode of modes)for(const motion of ids){
 const s=scene({...presetAt(2),mode,motion});
 const collar=layerNamed(s,'Collar & sleeves').paths;
 assert.equal(collar.length,2);
 assert.equal(defined(collar[0]).stroke,'#191919');
 assert.equal(defined(collar[0]).d,'M111 176 Q128 187 145 176');
 assert(pathAt(layerNamed(s,'Lapel'),1).d.includes('L86 192'));
}
console.log('Jacket uses one dark crew seam, while lapel edges and other collars remain.');
for(const mode of modes)for(const motion of [...ids,'still'] as const)for(const beard of [0,1,2]){
 const variants=[0,1,2].map(mouth=>({...presetAt(beard?2:0),mode,motion,beard,mouth,frame:'circle' as const}));
 const vectors=variants.map(o=>layerNamed(scene(o),'Mouth').paths.map(p=>p.d).join('|'));
 assert.equal(new Set(vectors).size,3);
 const exports=variants.map(o=>JSON.stringify(defined(animatedLayers(o).find(q=>q.nm==='Mouth')).shapes));
 assert.equal(new Set(exports).size,3);
 for(const f of [0,31,77])assert.equal(new Set(variants.map(o=>svg(o,false,320,f))).size,3);
}
console.log('Mouth variants stay distinct for all motions, beard shapes, modes, and exported key poses.');
for(const beard of [0,1,2,3,4,5])for(const moustache of [0,1,2,3]){
 const o={...presetAt(0),mode:'color' as const,beard,moustache};
 const graphics=scene(o),has=(name: string)=>graphics.some(l=>l.name===name);
 assert.equal(has('Beard'),beard!==0);
 assert.equal(has('Moustache'),moustache!==0);
 assert.equal(fromSearch(shareQuery(o)).moustache,moustache);
 assert.equal(fromSearch(shareQuery(o)).beard,beard);
 const covered=scene({...o,headwear:1});
 assert(!covered.some(l=>['Beard','Moustache'].includes(l.name)));
}
console.log('Beard and moustache are independently selectable, including neither.');
for(const mode of modes)for(const hair of [0,1,2,3,4,5,6,7]){
 const o={...presetAt(0),mode,hair,earring:1,motion:'delight' as const};
 const layers=scene(o),ear=layers.findIndex(l=>l.name==='Ears'),face=layers.findIndex(l=>l.name==='Face');
 const hairFront=layers.findIndex(l=>l.name==='Hair');
 assert.equal(hairFront<0,hair===5);
 if(hairFront>=0)assert(face<hairFront&&hairFront<ear,'Temple hair sits under the ear rim');
 for(const layer of layers.filter(l=>['Hair','Hair back','Braid','Ears','Hoops'].includes(l.name)))assert.equal(layer.parent,hair===2&&layer.name==='Hair back'?'Torso':'Head');
 const exp=animatedLayers(o);
 if(hair!==5)assert(exp.findIndex(l=>l.nm==='Ears')<exp.findIndex(l=>l.nm==='Hair'));
 assert(exp.findIndex(l=>l.nm==='Hoops')<exp.findIndex(l=>l.nm==='Ears'));
 assert(!scene({...o,headwear:1}).some(l=>['Hair','Hair back','Braid','Ears','Hoops'].includes(l.name)));
}
console.log('Hair and ears share their rig and layer in the same order in SVG and Lottie, for Round in both modes.');
assert.deepEqual(choicesFor('hair').map(({label})=>label).slice(8),['Loose waves','Mohawk','Emo fringe','Afro']);
assert.deepEqual(choicesFor('top').map(({label})=>label).slice(-4),['Hoodie','Button-up shirt','Turtleneck','Overalls']);
for(const mode of modes)for(const hair of [8,9,10,11])for(const [top,label] of [[6,'Hoodie'],[7,'Button-up shirt'],[8,'Turtleneck'],[9,'Overalls']] as const){
 const o={...presetAt(2),mode,hair,top,shirtHex:'#98765A',motion:'delight' as const};
 assert.deepEqual(fromSearch(shareQuery(o)),o);
 const parts=scene(o), idx=(name: string)=>parts.findIndex(l=>l.name===name);
 assert.equal(layerNamed(parts,'Hair').parent,'Head');
 assert(idx('Shirt')<idx(label)&&idx(label)<idx('Head'));
 if(hair===8)assert(idx('Hair back')<idx('Face')&&idx('Hair')<idx('Ears'));
 if(hair===10)assert(idx('Hair')>idx('Eyes')&&idx('Glasses')<idx('Hair'));
 const exp=animatedLayers(o);
 assert(exp.some(l=>l.nm===label));
 assert(!svg(o,true).includes('NaN'));
}
console.log('New hair and clothing retain correct layering, share links and exports in both modes.');
// Live Front Ink avatars now always choose Round, independent of older links.
for(const seed of [...presets.map(p=>p.name),'Jordan Lee']){
 const saved=fromSearch(new URLSearchParams({seed,head:'3',mode:'color'}));
 assert.deepEqual(saved,fromSearch(new URLSearchParams({seed,mode:'color'})));
 assert(!shareQuery(saved).has('head'));
 assert.deepEqual(fromSearch(shareQuery(saved)),saved);
}

assert.equal(choicesFor('beard').find(({value})=>value===5)?.label,'Shave shadow');
for(const mode of modes)for(const skinHex of ['#F3CAAB','#9F674C','#563B2F'])for(const motion of ids){
 const o={...presetAt(2),mode,skinHex,beard:5,motion};
 const shade=layerNamed(scene(o),'Beard'),stubble=layerNamed(scene({...o,beard:4}),'Beard');
 const full=layerNamed(scene({...o,beard:2}),'Beard');
 assert.equal(pathAt(shade).d,pathAt(full).d);
 assert.notEqual(pathAt(shade).fill,pathAt(full).fill);
 assert.equal(shade.parent,'Head');
 assert(shade.paths.length<stubble.paths.length);
 assert(shade.paths.every(p=>p.stroke==='none'));
 assert.equal(shade.paths.length,10);
 if(mode==='ink')assert.deepEqual([...new Set(shade.paths.map(p=>p.fill))],['#E9E9E9','#777777']);
 else assert(shade.paths.every(p=>p.fill!==skinHex&&p.fill!=='#191919'));
 assert(animatedLayers(o).some(l=>l.nm==='Beard'&&l.shapes?.length===shade.paths.length));
}
for(const mode of modes)for(const motion of ids){
 const base={...presetAt(4),mode,motion,headwear:0};
 for(const wear of [1,2,3,4,5,6,7]){
  const o={...base,hair:10,wear};
  const layers=scene(o), names=layers.map(q=>q.name);
  assert(names.indexOf('Glasses')>=0&&names.indexOf('Glasses')<names.indexOf('Hair'));
  const exported=animatedLayers(o).map(q=>q.nm);
  assert(exported.indexOf('Hair')>=0&&exported.indexOf('Hair')<exported.indexOf('Glasses'));
 }
 const loose=scene({...base,hair:8}), wavy=scene({...base,hair:6});
 assert.notEqual(pathAt(layerNamed(loose,'Hair back')).d,pathAt(layerNamed(wavy,'Hair back')).d);
 const crest=scene({...base,hair:9});
 assert(crest.some(q=>q.name==='Hair'));
 assert(!crest.some(q=>q.name==='Shaved temples'));
 assert(!animatedLayers({...base,hair:9}).some(q=>q.nm==='Shaved temples'));
}

for(const mode of modes) {
 const state=studioFromSearch(new URLSearchParams({seed:'Rory',hair:'twin-buns',mode,frame:'circle',motion:'surprise'}));
 assert.ok(scene(state).some(l=>l.name==='Hair back'));
 assert.ok(!scene(state).some(l=>l.name==='Bun ties'));
 const designs=new Set();
 for(const alias of ['bobby-pins','bow','snap-clip','flower-clip','butterfly-clip']){
  const o=studioFromSearch(new URLSearchParams({...Object.fromEntries(shareQuery(state)),hairAccessory:alias}));
  assert.deepEqual(studioFromSearch(shareQuery(o)),o);
  const layer=scene(o).find(l=>l.name==='Hair accessory');
  assert.equal(layer?.parent,'Head');
  assert.ok(layer?.paths.length);
  designs.add(layer.paths.map(p=>p.d).join('|'));
  assert.ok(svg(o,true).includes(pathAt(layer).d));
  assert.equal(animatedLayers(o).find(l=>l.nm==='Hair accessory')?.shapes?.length,layer.paths.length);
  for(const style of [{headwear:1},{headwear:2},{headwear:3},{hair:5},{hair:9}])
   assert(!scene({...o,...style}).some(l=>l.name==='Hair accessory'));
 }
 assert.equal(designs.size,5);
 assert(!scene(state).some(l=>l.name==='Hair accessory'));
}

for(const mode of modes){
 const o=studioFromSearch(new URLSearchParams({hair:'afro',hairAccessory:'butterfly-clip',mode,frame:'circle'}));
 assert.equal(o.hair,11);
 const artwork=scene(o);
 assert.notEqual(artwork.find(l=>l.name==='Hair')?.paths[0]?.d,scene({...o,hair:3}).find(l=>l.name==='Hair')?.paths[0]?.d);
 assert.ok(artwork.some(l=>l.name==='Hair accessory'&&l.parent==='Head'));
 assert(!scene({...o,headwear:2}).some(l=>['Hair','Hair accessory'].includes(l.name)));
}
