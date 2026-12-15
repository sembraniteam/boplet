import type {PaintKey} from './portrait-types.ts';
export const colourFields: Record<PaintKey, {label: string; swatches: string[]}>={
 hairHex:{label:'Hair',swatches:['#191919','#38251E','#73483A','#AB583D','#BD813B','#D6B36C','#685061','#777779']},
 beardHex:{label:'Beard',swatches:['#191919','#342820','#5A3A2B','#835036','#A85E3D','#B99065','#6C6561','#C5BDB0']},
 skinHex:{label:'Skin',swatches:['#F7DDC6','#F3CAAB','#E4AB89','#D89D74','#C28462','#9F674C','#805039','#603D2C']},
 browHex:{label:'Eyebrows',swatches:['#1C1B1D','#30241E','#554036','#704631','#995835','#AD793F','#5C4758','#797775']},
 shirtHex:{label:'Clothing',swatches:['#5969A3','#abbaff','#B2514C','#C7865B','#E2B961','#62725C','#398877','#292A31']},
 headwearHex:{label:'Headwear',swatches:['#29252E','#433E73','#526A88','#39786C','#78824F','#9F6375','#BC7857','#D7BCA5']}
};
const rgbHex = /^[0-9a-f]{6}$/i;
export function normaliseHex(value: unknown): string {
 const token=String(value??'').trim().replace(/^#/, '');
 return rgbHex.test(token) ? '#'+token.toUpperCase() : '';
}
export const validHex=(value: unknown)=>typeof value==='string'&&value.length===7&&value.startsWith('#')&&rgbHex.test(value.slice(1))?value.toUpperCase():'';
export function mix(a: string,b: string,f: number){
 const rgb=(c: string,i: number)=>parseInt(c.slice(i,i+2),16);
 return '#'+[1,3,5].map(i=>Math.round(rgb(a,i)*(1-f)+rgb(b,i)*f).toString(16).padStart(2,'0')).join('');
}
export function contrast(hex: string){
 const linear=(i:number)=>{const x=parseInt(hex.slice(i,i+2),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
 return .2126*linear(1)+.7152*linear(3)+.0722*linear(5) > .28 ?'#191919':'#FFFFFF';
}
