import {mountApiClipboard} from './studio/api-clipboard.ts';
import {mountColourControls} from './studio/studio-colours.ts';
import {createPlayback} from './studio/playback.ts';
import {buildTiles} from './components/portrait-gallery.ts';
import {downloadPortrait} from './studio/studio-export.ts';
import {mountTraitControls} from './studio/studio-controls.ts';
import {ANIMATION_FRAMES, ANIMATION_FPS, ANIMATION_SECONDS} from './avatar/animation-timing.ts';
import {captureExport, isExportFormat, replacePortrait} from './studio/studio-workflow.ts';
import type {PortraitState} from './avatar/portrait-types.ts';
import {BOPLET_API_PATH, fieldKeys, isMode, supportsHairAccessory} from './avatar/boplet-state.ts';
import {requiredElement} from './dom.ts';
import {studioFromSearch,randomisedPortrait,shareQuery,presetAt,seeded,clean,svg,motionChoices,presets} from './avatar/boplet-state.ts';

import {randomEnglishName} from './avatar/english-names.ts';
const params=new URLSearchParams(location.search);
type Elements = {"portrait":HTMLButtonElement; "play":HTMLButtonElement; "timeline":HTMLInputElement; "seed-form":HTMLFormElement; "seed":HTMLInputElement; "shuffle":HTMLButtonElement; "transparent":HTMLInputElement};
type ElementFor<I extends string> = I extends keyof Elements ? Elements[I] : I extends `field-${string}` ? HTMLSelectElement : HTMLElement;
const get = <I extends string>(id: I): ElementFor<I> => requiredElement(id) as ElementFor<I>;
const $=(s: string)=>[...document.querySelectorAll<HTMLElement>(s)];
let state=studioFromSearch(params),initial=presets.findIndex(p=>p.name===state.seed);
const playback=createPlayback(!matchMedia('(prefers-reduced-motion: reduce)').matches);
const tabs=[
 ['character','Character','M5 9a5 5 0 1 1 10 0 5 5 0 0 1-10 0Zm-2 11c0-3 3-5 7-5s7 2 7 5'],
 ['face','Face','M3 11a8 8 0 1 0 16 0 8 8 0 0 0-16 0Zm5-2h.1m5.9 0h.1M7 14q4 3 8 0'],
 ['accessories','Accessories','M2 10h4m10 0h4M9 10q2-2 4 0m-9 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm9 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z'],
 ['colour','Colours','M10 20a9 9 0 1 1 8-13c2 4-2 4-4 4s-3 2-2 4c1 2 0 5-2 5Zm-4-9h.1M10 6h.1m4.9 1h.1'],
 ['canvas','Canvas','M3 3h16v16H3zM5 16l4-4 3 3 3-5 2 6'],
 ['motion','Motion','M6 4l12 7-12 7V4Z']
] as const;
function toolTabs(){
 const rail=get('tool-nav');
 const pick=(key: string,focus=false)=>{
  for(const [id] of tabs){
   const chosen=id===key,b=get('tab-'+id);
   b.setAttribute('aria-selected',String(chosen));b.tabIndex=chosen?0:-1;
   get(id+'-panel').hidden=!chosen;
   if(chosen&&focus)b.focus();
  }
 };
 for(const [i,[id,label,path]] of tabs.entries()){
  const b=document.createElement('button');b.type='button';b.id='tab-'+id;b.setAttribute('role','tab');b.setAttribute('aria-controls',id+'-panel');b.setAttribute('aria-label',label);
  b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>${label}</span>`;
  b.onclick=()=>pick(id);
  b.onkeydown=e=>{
   const directions: Readonly<Record<string,number>>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3};
   const dir=directions[e.key];
   let n;if(dir)n=(i+dir+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;
   const next=tabs[n];
   if(next){e.preventDefault();pick(next[0],true);}
  };
  rail.append(b);
 }
 const wanted=location.hash.slice(1).replace(/-panel$/,'');
 pick(tabs.some(([k])=>k===wanted)?wanted:'character');
}
function controls(){
 mountTraitControls(change);
 for(const m of motionChoices){
  const b=document.createElement('button');b.type='button';b.className='motion-choice';b.dataset.motion=m.id;
  const title=document.createElement('strong'),note=document.createElement('span');title.textContent=m.title;note.textContent=m.caption;b.append(title,note);
  b.onclick=()=>{state.motion=m.id;sync();playFrom(0);};
  get('motion').append(b);
 }
 buildTiles(get('cast'),i=>{
  initial=i;setPortrait(presetAt(i));
 },{compact:true});
}
function sync(){
 for(const k of fieldKeys){const input=document.querySelector<HTMLSelectElement>('#field-'+k);if(input)input.value=String(state[k]);}
 colours.sync(state);
 const hijab=state.headwear===1;
 get('field-hair').disabled=state.headwear!==0;
 const accessoriesVisible=supportsHairAccessory(state.hair,state.headwear);
 get('field-hairAccessory').disabled=!accessoriesVisible;
 get('hair-accessory-hint').hidden=accessoriesVisible;
 for(const k of ['earring','beard','moustache'])get(`field-${k}`).disabled=hijab;
 const hint=get('headwear-hint');
 hint.hidden=state.headwear===0;
 hint.textContent=hijab?'Hair, earrings and facial hair are hidden while the hijab is on.':'Hair is hidden while the hat is on.';

 get('subject').textContent=state.seed;
 get('transparent').checked=state.transparent;
 for(const b of $('[data-mode]'))b.setAttribute('aria-pressed',String(state.mode===b.dataset.mode));
 for(const b of $('[data-motion]'))b.setAttribute('aria-pressed',String(state.motion===b.dataset.motion));
 for(const b of get('cast').querySelectorAll<HTMLButtonElement>('.tile'))b.setAttribute('aria-pressed',String(Number(b.dataset.i)===initial));
}
const actual=playback.current;
function paint(){
 const {playing,position:frame}=playback;
 get('portrait').innerHTML=svg(state,playing,512,playing?undefined:frame);
 if(playing&&frame)get('portrait').querySelector('svg')?.setCurrentTime?.(frame/ANIMATION_FPS);
 get('play').textContent=playing?'Pause':'Play';
}
function tick(frame=actual()){
 get('timeline').value=String(frame);
 get('time').textContent=(frame/ANIMATION_FPS).toFixed(1)+' / '+ANIMATION_SECONDS.toFixed(1)+' s';
}
let raf: number|undefined, last=-1;
function loop(){
 raf=undefined;
 if (!playback.playing) return;
 const frame=actual();
 if (frame!==last){last=frame;tick(frame);}
 raf=requestAnimationFrame(loop);
}
function stopAt(frame=actual()){
 if (raf!==undefined) cancelAnimationFrame(raf);
 raf=undefined;
 playback.pause(frame);
 paint();tick();
}
function playFrom(frame: number){
 playback.play(frame);paint();tick();
 if (raf===undefined) raf=requestAnimationFrame(loop);
}
function renderChange(t: number){sync();if(playback.playing)playFrom(t);else{playback.pause(t);paint();tick();}}
function change(next: Partial<PortraitState>){const t=actual();state=clean({...state,...next});renderChange(t);}
function setPortrait(next: PortraitState){
 const t=actual();state=replacePortrait(state,next);
 colours.discardPartDrafts();
 get('seed').value=state.seed;
 renderChange(t);
}
controls();
const colours=mountColourControls(change);
get('seed').value=state.seed;
get('timeline').max=String(ANIMATION_FRAMES);
toolTabs();sync();if(playback.playing)playFrom(0);else{paint();tick();}
get('seed-form').onsubmit=e=>{e.preventDefault();const s=seeded(get('seed').value);initial=presets.findIndex(p=>p.name===s.seed);setPortrait(s)};
get('shuffle').onclick=()=>{const s=randomisedPortrait(randomEnglishName(state.seed));initial=-1;setPortrait(s)};
for(const b of $('[data-mode]'))b.onclick=()=>{if(isMode(b.dataset.mode))change({mode:b.dataset.mode});};
get('portrait').onclick=()=>playFrom(0);
get('play').onclick=()=>{if(playback.playing)stopAt();else playFrom(playback.position===ANIMATION_FRAMES?0:playback.position)};
get('timeline').oninput=()=>stopAt(get('timeline').valueAsNumber);
get('transparent').onchange=e=>change({transparent:(e.currentTarget as HTMLInputElement).checked});
mountApiClipboard(()=>{
 const url=new URL(BOPLET_API_PATH+'/svg',location.origin);
 url.search=shareQuery(state).toString();
 url.searchParams.set('animation','true');
 url.searchParams.set('size','512');
 return url.href;
});
for(const b of $('[data-format]'))b.onclick=async()=>{
 const format=b.dataset.format;if(!isExportFormat(format))return;
 const snapshot=captureExport(state,actual(),format);
 try{
  await downloadPortrait(snapshot);
  get('status').textContent='Download ready.';
 }catch{get('status').textContent='Could not download this portrait. Try again.'}
};
