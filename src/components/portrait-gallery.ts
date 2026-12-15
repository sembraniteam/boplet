import type {Mode, PortraitState} from '../avatar/portrait-types.ts';
import {presetAt, presets, svg} from '../avatar/boplet-state.ts';

export function buildTiles(el: HTMLElement,fn: (index: number) => void,{compact=false,mode='ink'}: {compact?:boolean;mode?:Mode}={}){
 const tiles: {art:HTMLSpanElement;portrait:PortraitState}[]=[];
 for(let i=0;i<presets.length;i++){
  const o=presetAt(i), b=document.createElement('button');b.className='tile';b.type='button';b.dataset.i=String(i);b.setAttribute('aria-label',o.seed);
  const figure=document.createElement('span');figure.className='tile-art';figure.setAttribute('aria-hidden','true');
  const label=document.createElement('span');label.className='tile-label';label.textContent=o.seed;
  b.append(figure,label);b.onclick=()=>fn(i);el.append(b);
  tiles.push({art:figure,portrait:o});
 }
 const paint=(value:Mode)=>{for(const {art,portrait} of tiles){
  art.innerHTML=svg({...portrait,mode:value,frame:'square',motion:'still'},false,compact?84:240,0);
 }};
 paint(mode);
 return paint;
}
