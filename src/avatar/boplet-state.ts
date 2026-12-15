import type {Frame, PortraitSpec, PortraitState} from './portrait-types.ts';
import {validHex} from './boplet-paints.ts';
import {defaults,presets,svg} from './boplet-render.ts';
import {motionChoices,V1_DEFAULTS,fieldValues,retiredStudioHair,fieldKeys,paintKeys,isFrame,normaliseHex,resolveField,resolveMode,resolveMotion} from './v1-options.ts';
import {parseBoolean} from './v1-query.ts';
export * from './v1-options.ts';
export {presets,svg,motionChoices};
export const STUDIO_DEFAULT_FRAME: Frame='square';
const castBackgrounds=['#ABBAFF','#FFD483','#C8DBB1','#F5B4B7','#F4CD78','#BFC2F1','#ADD8CF','#EDBFA4'] as const;
const base: PortraitSpec={...defaults,bg:'#ABBAFF',frame:V1_DEFAULTS.frame};
const tag=(s: string)=>s.trim().normalize('NFKC').toLowerCase();
const nice=(s: string | null)=>String(s??'').trim().normalize('NFC').slice(0,64);
function rng(seed: string){
 let h=2166136261;for(const c of tag(seed))h=Math.imul(h^(c.codePointAt(0) ?? 0),16777619);
 return (n: number)=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)%n};
}
export function presetAt(i: number): PortraitState{const j=Number.isInteger(i)&&presets[i]?i:4;const preset=presets[j]??presets[4];return clean({...base,...preset,bg:castBackgrounds[j]??castBackgrounds[4],seed:preset.name});}
export function clean(s: PortraitSpec & {seed: string}): PortraitState{
 for(const k of paintKeys){const c=validHex(s[k]);if(c)s[k]=c;else delete s[k];}
 const headwear=resolveField('headwear',s.headwear);
 s.headwear=typeof headwear==='number'?headwear:0;
 s.bg=normaliseHex(s.bg)||'#ABBAFF';
 s.transparent=!!s.transparent;
 return s as PortraitState;
}
export function seeded(input: string | null): PortraitState{
 const seed=nice(input)||V1_DEFAULTS.seed,exact=presets.findIndex(p=>tag(p.name)===tag(seed));
 if(exact>=0)return {...presetAt(exact),seed};
 const r=rng(seed);r(4); // Keep existing names' other traits stable after retiring the head draw.
 const s={...base,seed,hair:r(8),top:r(6),eyes:r(3),brows:r(2),nose:r(3),mouth:r(3),wear:r(5)%4,earring:r(4)%3,palette:r(6),beard:r(8)>5?1:0,bg:castBackgrounds[r(castBackgrounds.length)]??base.bg};
 return clean(s);
}
export function fromSearch(q: URLSearchParams, defaultFrame?: Frame): PortraitState{
 const o=seeded(q.get('seed'));
 if(defaultFrame)o.frame=defaultFrame;
 for(const k of fieldKeys){
  const v=resolveField(k,q.get(k));
  if(k==='frame'){if(isFrame(v))o.frame=v;}
  else if(typeof v==='number')o[k]=v;
 }
 for(const k of paintKeys){const c=validHex(q.get(k));if(c)o[k]=c;}
 const mode=resolveMode(q.get('mode')), motion=resolveMotion(q.get('motion'));
 if(mode)o.mode=mode;
 if(motion)o.motion=motion;
 const transparent=parseBoolean(q.get('transparent'));
 if(transparent!==null)o.transparent=transparent;
 const background=normaliseHex(q.get('bg')??q.get('background'));
 if(background)o.bg=background;
 return clean(o);
}
// The random button uses a separate sequence: existing seed-only links never change.
export function randomisedPortrait(seed: string): PortraitState {
 const portrait=seeded(seed), draw=rng('boplet-random-v1:'+seed);
 for(const key of ['hair','headwear','top','eyes','brows','nose','mouth','wear','earring','beard','moustache','palette'] as const){
  const options=fieldValues(key);
  const values=key==='hair'?options.filter(value=>value!==retiredStudioHair.old):options;
  const value=values[draw(values.length)];
  if(typeof value==='number')portrait[key]=value;
 }
 return portrait;
}
export function studioFromSearch(params: URLSearchParams): PortraitState {
 const query=new URLSearchParams(params);
 const seed=query.get('seed');
 const preset=query.get('preset');
 if(!seed?.trim() && preset){
  const match=presets.find(p=>tag(p.name)===tag(preset));
  if(match)query.set('seed',match.name);
 }
 const portrait=fromSearch(query,STUDIO_DEFAULT_FRAME);
 if(portrait.hair===retiredStudioHair.old)portrait.hair=retiredStudioHair.replacement;
 return portrait;
}
export function shareQuery(o: PortraitState){const q=new URLSearchParams({seed:o.seed,mode:o.mode,bg:o.bg,motion:o.motion,transparent:o.transparent?'1':'0'});for(const k of fieldKeys)q.set(k,String(o[k]));for(const k of paintKeys){const value=o[k];if(value&&validHex(value))q.set(k,value);}return q;}
