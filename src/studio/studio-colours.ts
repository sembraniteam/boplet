import type {PaintKey, PortraitState} from '../avatar/portrait-types.ts';
import {portraitPaint} from '../avatar/boplet-render.ts';
import {colourFields} from '../avatar/boplet-paints.ts';
import {requiredElement} from '../dom.ts';
import {bindHexField} from './studio-controls.ts';

type ColourControls = {f: HTMLFieldSetElement; picker: HTMLInputElement; binding: ReturnType<typeof bindHexField>; choices: [string, HTMLButtonElement][]; reset: HTMLButtonElement};
const backgroundChoices=[
 ['Paper','#FDFCF7'],['White','#FFFFFF'],['Ink','#20231E'],['Periwinkle','#ABBAFF'],
 ['Butter','#FFD483'],['Blush','#F5B4B7'],['Sage','#C8DBB1'],['Mint','#ADD8CF'],
 ['Lavender','#D9D1F5'],['Peach','#EDBFA4']
] as const;
const paintKeys: Record<PaintKey,keyof ReturnType<typeof portraitPaint>>={hairHex:'hair',beardHex:'beard',skinHex:'skin',browHex:'brow',shirtHex:'shirt',headwearHex:'headwear'};
const paints=Object.keys(colourFields) as PaintKey[];

export function mountColourControls(change: (patch: Partial<PortraitState>) => void) {
 const colourNodes: Partial<Record<PaintKey, ColourControls>> = {};
 const backgroundPicker=requiredElement('background-picker',HTMLInputElement);
 const backgroundHex=bindHexField(requiredElement('background-hex',HTMLInputElement),requiredElement('background-hex-error'),setBackground);
 const colourButton=requiredElement('enable-colour',HTMLButtonElement);
 const inkHint=requiredElement('ink-hint');
 const palette=requiredElement('field-palette',HTMLSelectElement);
 backgroundPicker.oninput=()=>{backgroundHex.discard();setBackground(backgroundPicker.value);};
 function setBackground(bg: string){change({bg,transparent:false});}
 function backgroundPalette(){
  const stack=requiredElement('background-swatches');
  for(const [label,hex] of backgroundChoices){
   const b=document.createElement('button');b.type='button';b.title=label+' '+hex;b.dataset.background=hex;
   b.setAttribute('aria-label',label+' background '+hex);b.style.setProperty('--swatch',hex);
   b.onclick=()=>{backgroundHex.discard();setBackground(hex);};stack.append(b);
  }
 }
 function colourControls(){
  for(const k of paints){
   const part=colourFields[k];
   const f=document.createElement('fieldset');f.className='part-colour';
   const title=document.createElement('legend');title.textContent=part.label;f.append(title);
   const swatches=document.createElement('div');swatches.className='part-swatches';
   swatches.setAttribute('role','group');swatches.setAttribute('aria-label',part.label+' palette');
   const choices=part.swatches.map(hex=>{
    const b=document.createElement('button');b.type='button';b.title=hex;b.setAttribute('aria-label',part.label+' '+hex);
    b.style.setProperty('--swatch',hex);b.onclick=()=>setPart(hex);swatches.append(b);return [hex,b] as [string,HTMLButtonElement];
   });
   const inputs=document.createElement('div');inputs.className='part-custom';
   const picker=document.createElement('input');picker.type='color';picker.setAttribute('aria-label',part.label+' colour picker');picker.oninput=()=>setPart(picker.value);
   const hex=document.createElement('input');hex.type='text';hex.pattern='#?[0-9a-fA-F]{6}';hex.maxLength=7;hex.setAttribute('aria-label',part.label+' hex colour');
   const error=document.createElement('p');error.id=k+'-error';error.className='field-error';
   error.setAttribute('role','alert');error.textContent='Enter a six-digit hex colour.';error.hidden=true;
   const binding=bindHexField(hex,error,value=>change({[k]:value}));
   function setPart(value?: string){binding.discard();change({[k]:value});}
   const reset=document.createElement('button');reset.type='button';reset.className='action';reset.textContent='Reset';reset.setAttribute('aria-label','Reset '+part.label.toLowerCase()+' colour');reset.onclick=()=>setPart();
   inputs.append(picker,hex,reset,error);f.append(swatches,inputs);requiredElement('part-colours').append(f);
   colourNodes[k]={f,picker,binding,choices,reset};
  }
  colourButton.onclick=()=>change({mode:'color'});
 }
 function sync(state: PortraitState){
  backgroundPicker.value=state.bg;
  backgroundHex.sync(state.bg);
  for(const swatch of document.querySelectorAll<HTMLButtonElement>('[data-background]')){
   swatch.setAttribute('aria-pressed',String(!state.transparent&&swatch.dataset.background===state.bg));
  }
  const off=state.mode==='ink',paint=portraitPaint(state);
  inkHint.hidden=!off;colourButton.hidden=!off;
  palette.disabled=off;
  for(const k of paints){
   const node=colourNodes[k];if(!node)continue;
   const {f,picker,binding,choices,reset}=node;
   const value=paint[paintKeys[k]].toUpperCase();
   f.disabled=off;picker.value=value;binding.sync(value);reset.disabled=off||!state[k];
   for(const [c,b] of choices)b.setAttribute('aria-pressed',String(c.toUpperCase()===value));
  }
 }

 colourControls();
 backgroundPalette();
 return {
  sync,
  discardPartDrafts(){
   for (const node of Object.values(colourNodes)) node.binding.discard();
  },
 };
}
