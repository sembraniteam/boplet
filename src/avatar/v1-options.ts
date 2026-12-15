export {normaliseHex} from './boplet-paints.ts';
import type {Frame, Mode, PaintKey} from './portrait-types.ts';
import {colourFields} from './boplet-paints.ts';
import {motionChoices} from './boplet-motion.ts';
export {colourFields, motionChoices};
// Wire values and aliases are part of v1. Edit labels without renaming URLs.
type Choice = {label: string; value: Frame | number; alias: string};
type Entry = {label: string; choices: readonly Choice[]};
// Still addressable in API v1, but no longer offered in the visual editor.
export const retiredStudioHair = {old: 8, replacement: 6} as const;
export const v1Fields = {
 hair: {label:"Hair",choices:[
  {"label":"Swept fringe","value":0,"alias":"swept-fringe"},
  {"label":"Side part","value":1,"alias":"side-part"},
  {"label":"Long loose hair","value":2,"alias":"long-side-part"},
  {"label":"Curled crop","value":3,"alias":"curled-crop"},
  {"label":"Side braid","value":4,"alias":"side-braid"},
  {"label":"Shaved","value":5,"alias":"shaved"},
  {"label":"Wavy fringe","value":6,"alias":"wavy-fringe"},
  {"label":"Twin buns","value":7,"alias":"twin-buns"},
  {"label":"Loose waves","value":8,"alias":"loose-waves"},
  {"label":"Mohawk","value":9,"alias":"mohawk"},
  {"label":"Emo fringe","value":10,"alias":"emo-fringe"},
  {"label":"Afro","value":11,"alias":"afro"},
 ]},
 hairAccessory: {label:"Hair accessory",choices:[
  {"label":"None","value":0,"alias":"none"},
  {"label":"Bobby pins","value":1,"alias":"bobby-pins"},
  {"label":"Bow","value":2,"alias":"bow"},
  {"label":"Snap clip","value":3,"alias":"snap-clip"},
  {"label":"Flower clip","value":4,"alias":"flower-clip"},
  {"label":"Butterfly clip","value":5,"alias":"butterfly-clip"},
 ]},
 headwear: {label:"Headwear",choices:[
  {"label":"None","value":0,"alias":"none"},
  {"label":"Draped hijab","value":1,"alias":"draped-hijab"},
  {"label":"Santa hat","value":2,"alias":"santa-hat"},
  {"label":"Viking helmet","value":3,"alias":"viking-helmet"},
 ]},
 top: {label:"Outfit",choices:[
  {"label":"Dotted tee","value":0,"alias":"dotted-tee"},
  {"label":"Moon tee","value":1,"alias":"moon-tee"},
  {"label":"Flower tee","value":2,"alias":"flower-tee"},
  {"label":"Striped tee","value":3,"alias":"striped-tee"},
  {"label":"Jacket","value":4,"alias":"jacket"},
  {"label":"Plain tee","value":5,"alias":"plain-tee"},
  {"label":"Hoodie","value":6,"alias":"hoodie"},
  {"label":"Button-up shirt","value":7,"alias":"button-up-shirt"},
  {"label":"Turtleneck","value":8,"alias":"turtleneck"},
  {"label":"Overalls","value":9,"alias":"overalls"},
 ]},
 eyes: {label:"Eyes",choices:[
  {"label":"Dots","value":0,"alias":"dots"},
  {"label":"Happy squint","value":1,"alias":"happy-squint"},
  {"label":"Small dots","value":2,"alias":"small-dots"},
 ]},
 brows: {label:"Eyebrows",choices:[
  {"label":"Angled","value":0,"alias":"angled"},
  {"label":"Soft arch","value":1,"alias":"soft-arch"},
 ]},
 nose: {label:"Nose",choices:[
  {"label":"Long hook","value":0,"alias":"long-hook"},
  {"label":"Short hook","value":1,"alias":"short-hook"},
  {"label":"Soft curve","value":2,"alias":"soft-curve"},
 ]},
 mouth: {label:"Mouth",choices:[
  {"label":"Small smile","value":0,"alias":"small-smile"},
  {"label":"Wide smile","value":1,"alias":"wide-smile"},
  {"label":"Neutral","value":2,"alias":"neutral"},
 ]},
 wear: {label:"Glasses",choices:[
  {"label":"None","value":0,"alias":"none"},
  {"label":"Round","value":1,"alias":"round"},
  {"label":"Rounded square","value":2,"alias":"rounded-square"},
  {"label":"Lifted corner","value":3,"alias":"lifted-corner"},
  {"label":"Slim oval","value":4,"alias":"slim-oval"},
  {"label":"Hexagonal","value":5,"alias":"hexagonal"},
  {"label":"Browline","value":6,"alias":"browline"},
  {"label":"Sunglasses","value":7,"alias":"sunglasses"},
 ]},
 beard: {label:"Beard",choices:[
  {"label":"None","value":0,"alias":"none"},
  {"label":"Short full beard","value":1,"alias":"short-full-beard"},
  {"label":"Round full beard","value":2,"alias":"round-full-beard"},
  {"label":"Chin tuft","value":3,"alias":"chin-tuft"},
  {"label":"Stubble","value":4,"alias":"stubble"},
  {"label":"Shave shadow","value":5,"alias":"shave-shadow"},
 ]},
 moustache: {label:"Moustache",choices:[
  {"label":"None","value":0,"alias":"none"},
  {"label":"Natural","value":1,"alias":"natural"},
  {"label":"Handlebar","value":2,"alias":"handlebar"},
  {"label":"Pencil","value":3,"alias":"pencil"},
 ]},
 earring: {label:"Earrings",choices:[
  {"label":"None","value":0,"alias":"none"},
  {"label":"Hoops","value":1,"alias":"hoops"},
  {"label":"Studs","value":2,"alias":"studs"},
 ]},
 palette: {label:"Character palette",choices:[
  {"label":"Peach / indigo","value":0,"alias":"peach-indigo"},
  {"label":"Warm tan / olive","value":1,"alias":"warm-tan-olive"},
  {"label":"Copper / clay","value":2,"alias":"copper-clay"},
  {"label":"Deep tan / blue","value":3,"alias":"deep-tan-blue"},
  {"label":"Ivory / terracotta","value":4,"alias":"ivory-terracotta"},
  {"label":"Bronze / lilac","value":5,"alias":"bronze-lilac"},
 ]},
 skinTone: {label:"Skin",choices:[
  {"label":"Palette default","value":-1,"alias":"palette-default"},
  {"label":"Peach","value":0,"alias":"peach"},
  {"label":"Warm tan","value":1,"alias":"warm-tan"},
  {"label":"Copper","value":2,"alias":"copper"},
  {"label":"Deep tan","value":3,"alias":"deep-tan"},
  {"label":"Ivory","value":4,"alias":"ivory"},
  {"label":"Bronze","value":5,"alias":"bronze"},
 ]},
 hairTone: {label:"Hair colour",choices:[
  {"label":"Palette default","value":-1,"alias":"palette-default"},
  {"label":"Ink black","value":0,"alias":"ink-black"},
  {"label":"Dark chestnut","value":1,"alias":"dark-chestnut"},
  {"label":"Copper","value":2,"alias":"copper"},
  {"label":"Soft black","value":3,"alias":"soft-black"},
  {"label":"Plum","value":4,"alias":"plum"},
  {"label":"Espresso","value":5,"alias":"espresso"},
 ]},
 outfitTone: {label:"Outfit colour",choices:[
  {"label":"Palette default","value":-1,"alias":"palette-default"},
  {"label":"Indigo","value":0,"alias":"indigo"},
  {"label":"Olive","value":1,"alias":"olive"},
  {"label":"Clay","value":2,"alias":"clay"},
  {"label":"Blue","value":3,"alias":"blue"},
  {"label":"Terracotta","value":4,"alias":"terracotta"},
  {"label":"Lilac","value":5,"alias":"lilac"},
 ]},
 frame: {label:"Crop",choices:[
  {"label":"Square","value":"square","alias":"square"},
  {"label":"Soft square","value":"rounded","alias":"soft-square"},
  {"label":"Circle","value":"circle","alias":"circle"},
 ]},
} as const satisfies Record<string, Entry>;

export const supportsHairAccessory = (hair: number, headwear: number) => headwear === 0 && hair !== 5 && hair !== 9;
export type Field = keyof typeof v1Fields;
export const fieldKeys = Object.keys(v1Fields) as Field[];
export const paintKeys = Object.keys(colourFields) as PaintKey[];
export const isField = (value: string): value is Field => Object.hasOwn(v1Fields, value);
export const isPaint = (value: string): value is PaintKey => Object.hasOwn(colourFields, value);
export const isFrame = (value: unknown): value is Frame => value === 'square' || value === 'rounded' || value === 'circle';
export const isMode = (value: unknown): value is Mode => value === 'ink' || value === 'color';
export const names = Object.fromEntries(fieldKeys.map(field=>[field,v1Fields[field].label])) as Record<Field,string>;
export const fieldValues = (field: Field): (Frame | number)[] => choicesFor(field).map(choice=>choice.value);

export const BOPLET_API_PATH = '/api/v1/boplet';
export const V1_DEFAULTS = {
 seed: 'Rory', mode: 'ink', frame: 'rounded', motion: 'curious', size: 256,
} as const;
export const V1_SIZE = {min:32,max:1024,default:V1_DEFAULTS.size,format:'svg'} as const;
export const modeChoices = [{label:'Ink',value:'ink'}, {label:'Colour',value:'color'}] as const;
export const demoMovement = [{label:'Still',value:'still'}, ...motionChoices.map(({id,title})=>({label:title,value:id}))];
export const optionToken = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function choicesFor(field: Field): readonly Choice[] {
 return v1Fields[field].choices;
}
export function resolveField(field: Field, input: unknown): Frame | number | undefined {
 if(typeof input!=='string' && typeof input!=='number')return;
 const value=String(input);
 const choices=choicesFor(field);
 return (choices.find(choice=>String(choice.value)===value) ?? choices.find(choice=>choice.alias===value))?.value;
}
export function resolveMode(value: unknown): Mode | undefined {
 const mode=value==='colour'?'color':value;
 return isMode(mode)?mode:undefined;
}
export function resolveMotion(value: unknown) {
 return motionChoices.find(option=>option.id===value)?.id;
}
export const optionAliases = Object.fromEntries(fieldKeys.map(field=>[field,
 Object.fromEntries(choicesFor(field).map(({alias,value})=>[alias,value])),
])) as Record<Field,Record<string,Frame|number>>;
