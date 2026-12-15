import test from 'node:test';
import assert from 'node:assert/strict';
import {choicesFor, fieldKeys, fromSearch, presetAt, randomisedPortrait, studioFromSearch, seeded, shareQuery, STUDIO_DEFAULT_FRAME, svg} from '../src/avatar/boplet-state.ts';
import {scene} from '../src/avatar/boplet-render.ts';
import {captureExport, replacePortrait, studioChoicesFor} from '../src/studio/studio-workflow.ts';
import {easeProgress,sampleTrack} from '../src/avatar/animation-timing.ts';
import {expectDefined as defined} from './expect-defined.ts';
import {createPlayback} from "../src/studio/playback.ts";

test('a fresh portrait keeps canvas and motion but resets custom character colours',()=>{
 const previous={...seeded('Rory'),hairHex:'#AB583D',skinHex:'#915124',bg:'#FFD483',mode:'color',frame:'circle',transparent:true,motion:'surprise'} as const;
 for(const next of [seeded('Jordan Blake'),seeded('Harper Brown'),presetAt(3)]){
  const portrait=replacePortrait(previous,next);
  for(const key of ['bg','mode','frame','transparent','motion'] as const) assert.equal(portrait[key],previous[key]);
  assert.equal(portrait.seed,next.seed);
  assert.equal(portrait.hairHex,next.hairHex);
  assert.equal(portrait.skinHex,next.skinHex);
 }
});

test('export keeps the captured frame and filename even if Studio state changes',async()=>{
 const state=seeded('Rory'), png=captureExport(state,31,'png');
 state.seed='Inez';state.bg='#FFD483';
 await Promise.resolve();
 assert.equal(png.filename,'boplet-rory.png');
 assert.equal(png.portrait.seed,'Rory');
 assert.notEqual(png.portrait.bg,state.bg);
 assert.equal(png.frame,31);
});

test('sampled SVG follows CSS ease-in-out, not smoothstep, between keyframes',()=>{
 assert.equal(easeProgress(0),0);
 assert.equal(easeProgress(1),1);
 assert.ok(Math.abs(easeProgress(.25)-.1291619005687877)<1e-6);
 assert.ok(Math.abs(easeProgress(.75)-.8708380994312123)<1e-6);
 assert.deepEqual(sampleTrack([[0,10],[24,12]],24),[12]);
 const avatar={...seeded('Rory'),motion:'curious'} as const;
 const sample=svg(avatar,false,256,6);
 const rotation=sampleTrack([[0,0],[24,-3.5]],6)[0];
 assert.match(sample,/rotate\(-0\.452066[0-9]*\)/);
 assert.ok(Math.abs(defined(rotation)+.45206665)<1e-6);
});


test('Studio opens in Square without overriding explicit frame choices or the API default',()=>{
 const blank=new URLSearchParams();
 const studio=fromSearch(blank,STUDIO_DEFAULT_FRAME);
 assert.equal(studio.frame,'square');
 assert.equal(shareQuery(studio).get('frame'),'square');
 assert.doesNotMatch(svg(studio,false),/<clipPath/);
 for(const [frame,expected] of [['soft-square','rounded'],['circle','circle']] as const){
  assert.equal(fromSearch(new URLSearchParams({frame}),STUDIO_DEFAULT_FRAME).frame,expected);
 }
 assert.equal(fromSearch(blank).frame,'rounded');
});

test('new glasses have distinct outlines and move with the head in both modes',()=>{
 for(const mode of ['ink','color']){
  const samples=['slim-oval','hexagonal','browline'].map(wear=>{
   const s=fromSearch(new URLSearchParams({wear,mode}));
   const layer=scene(s).find(layer=>layer.name==='Glasses');
   assert.ok(layer);
   assert.equal(layer.parent,'Head');
   assert.ok(layer.paths.every(path=>svg(s,false).includes(path.d)));
   return layer.paths.slice(1,3).map(path=>path.d).join(';');
  });
  assert.equal(new Set(samples).size,3);
 }
});


test('Surprised mouth stays distinct on dark and light full beards',()=>{
 const luminance=(hex:string)=>{
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return .2126*defined(r)+.7152*defined(g)+.0722*defined(b);
 };
 for(const [mode,beardHex] of [['ink','#191919'],['color','#191919'],['color','#233649'],['color','#C5BDB0']] as const){
  for(const beard of ['short-full-beard','round-full-beard']){
   const state=fromSearch(new URLSearchParams({motion:'surprise',mode,beard,beardHex}));
   const art=scene(state);
   const hair=art.find(layer=>layer.name==='Beard')?.paths[0]?.fill;
   const mouth=art.find(layer=>layer.name==='Mouth')?.paths[0];
   assert.ok(hair&&mouth);
   assert.equal(mouth.fill,'#231B1E');
   const values=[luminance(hair),luminance(mouth.stroke)].sort((a,b)=>a-b);
   assert.ok((defined(values[1])+.05)/(defined(values[0])+.05)>3,mode+' '+beardHex+' '+beard);
   assert.match(svg(state,false),/stroke-width="1.35"/);
  }
 }
});


test('Sunglasses keep two opaque dark lenses attached to the animated head',()=>{
 for(const mode of ['ink','color']){
  const avatar=fromSearch(new URLSearchParams({wear:'sunglasses',mode,motion:'surprise'}));
  assert.equal(avatar.wear,7);
  const layers=scene(avatar), head=layers.find(l=>l.name==='Head'), glasses=layers.find(l=>l.name==='Glasses');
  assert.ok(head && glasses);
  assert.equal(glasses.parent,'Head');
  const lenses=glasses.paths.filter(path=>path.fill!=='none');
  assert.equal(lenses.length,2);
  for(const lens of lenses)assert.equal(lens.fill,mode==='ink'?'#202020':'#202632');
  const output=svg(avatar,true);
  assert.match(output,/<animateTransform/);
  assert.ok(lenses.every(lens=>output.includes(lens.d)));
 }
});


test('Santa hat and Viking helmet follow the head and retain facial hair and eyewear',()=>{
 for(const [alias,name,defaultColour] of [
  ['santa-hat','Santa hat','#AD343D'], ['viking-helmet','Viking helmet','#68727A'],
 ] as const){
  for(const mode of ['ink','color']){
   const avatar=fromSearch(new URLSearchParams({seed:'Miles',headwear:alias,mode,motion:'surprise'}));
   const artwork=scene(avatar);
   const hat=artwork.find(layer=>layer.name===name);
   assert.equal(hat?.parent,'Head');
   assert.ok(artwork.some(layer=>layer.name==='Beard'));
   assert.ok(artwork.some(layer=>layer.name==='Glasses'));
   assert.ok(!artwork.some(layer=>layer.name.startsWith('Hair')||layer.name.startsWith('Hijab')));
   if(mode==='color'){
    assert.ok(hat?.paths.some(path=>path.fill===defaultColour));
    assert.ok(svg({...avatar,headwearHex:'#6B448C'},true).includes('#6B448C'));
   }
  }
 }
});


test('Studio sorts attribute labels A–Z without reordering or renumbering the API catalogue',()=>{
 const compare=new Intl.Collator('en',{sensitivity:'base'}).compare;
 for(const field of fieldKeys){
  const catalogue=choicesFor(field);
  const before=catalogue.map(({value})=>value);
  const studio=studioChoicesFor(field);
  const labels=studio.map(({label})=>label);
  assert.deepEqual(labels,[...labels].sort(compare),field);
  assert.deepEqual(new Set(studio),new Set(catalogue.filter(choice=>field!=='hair'||choice.alias!=='loose-waves')),field);
  assert.deepEqual(catalogue.map(({value})=>value),before,field);
 }
 assert.deepEqual(studioChoicesFor('frame').map(({label})=>label),['Circle','Soft square','Square']);
});


test('Studio accepts named presets, explicit overrides, and both API boolean spellings',()=>{
 const state=studioFromSearch(new URLSearchParams('preset=mIlEs&transparent=true&frame=soft-square'));
 assert.equal(state.seed,'Miles');
 assert.equal(state.wear,presetAt(2).wear);
 assert.equal(state.transparent,true);
 assert.equal(state.frame,'rounded');
 assert.equal(studioFromSearch(new URLSearchParams('preset=Miles&seed=Rory&transparent=false')).seed,'Rory');
 assert.equal(studioFromSearch(new URLSearchParams('transparent=1')).transparent,true);
 assert.equal(studioFromSearch(new URLSearchParams('transparent=0')).transparent,false);
});

test('the modern randomiser includes every character choice without changing seed-only avatars',()=>{
 const variants=Array.from({length:1500},(_,index)=>randomisedPortrait('Audit name '+index));
 for(const key of ['hair','headwear','top','wear','earring','beard','moustache'] as const)
  assert.deepEqual(new Set(variants.map(s=>s[key])),new Set(studioChoicesFor(key).map(opt=>opt.value)),key);
 const seed='Jordan Blake', baseline=seeded(seed), random=randomisedPortrait(seed);
 assert.deepEqual(random,randomisedPortrait(seed));
 assert.deepEqual(seeded(seed),baseline);
 assert.deepEqual(studioFromSearch(shareQuery(random)),random);
});

test('retired Loose waves maps to Wavy fringe in Studio while its API alias still works',()=>{
 for(const hair of ['loose-waves','8']){
  const query=new URLSearchParams({hair});
  assert.equal(studioFromSearch(query).hair,6);
  assert.equal(fromSearch(query).hair,8);
 }
});

test('Long loose hair drapes behind the shirt and follows the head in both modes',()=>{
 for(const mode of ['ink','color']){
 const choice=studioChoicesFor('hair').find(option=>option.value===2);
 assert.equal(choice?.label,'Long loose hair');
 assert.equal(choice?.alias,'long-side-part');
 const portrait=studioFromSearch(new URLSearchParams({seed:'Rory',hair:'long-side-part',mode,motion:'surprise'}));
 assert.equal(portrait.hair,2);
 const layers=scene(portrait),back=layers.findIndex(l=>l.name==='Hair back');
 const shirt=layers.findIndex(l=>l.name==='Shirt'),head=layers.find(l=>l.name==='Head');
 assert.ok(back>=0&&back<shirt&&head);
 assert.equal(defined(layers[back]).parent,'Torso');
 assert.deepEqual(defined(layers[back]).motion,head.motion);
 assert.deepEqual(defined(layers[back]).anchor,head.anchor);
 assert.equal(defined(layers[back]).paths.length,2);
 assert.ok(!layers.some(l=>l.name==='Ears'));
 assert.ok(scene({...portrait,earring:1}).some(l=>l.name==='Hoops'));
 }
});

test('the Studio timeline pauses, scrubs and loops at the same frame rate',()=>{
 let now = 0;
 const playback = createPlayback(false,()=>now);
 assert.equal(playback.current(),0);
 playback.pause(45);
 now = 500;
 assert.equal(playback.current(),45);
 playback.play(45);
 now += 1000;
 assert.equal(playback.current(),75);
 playback.pause();
 now += 1000;
 assert.equal(playback.current(),75);
 playback.play(90);
 now += 1000;
 assert.equal(playback.current(),0);
});

test('resuming starts at the exact selected integer frame',()=>{
 for(const start of [0,1000,10_000,12_345.6789]){
  const playback=createPlayback(false,()=>start);
  for(let frame=0;frame<120;frame++){
   playback.pause(frame);
   playback.play(frame);
   assert.equal(playback.current(),frame,'frame '+frame+' at clock '+start);
  }
 }
});
