export type Frame = 'square' | 'rounded' | 'circle';
export type Mode = 'ink' | 'color';
export type MotionName = 'curious' | 'delight' | 'surprise';
export type PaintKey = 'hairHex' | 'beardHex' | 'skinHex' | 'browHex' | 'shirtHex' | 'headwearHex';
export type Point = [x: number, y: number];
export type Keyframe = [frame: number, ...coordinates: number[]];
export type Channel = 'p' | 'r' | 's';
export type Motion = Partial<Record<Channel, Keyframe[]>>;
export interface PortraitTraits {
  hair: number; hairAccessory: number; headwear: number; eyes: number; brows: number;
  nose: number; mouth: number; wear: number; beard: number; moustache: number;
  top: number; earring: number; palette: number; skinTone: number; hairTone: number;
  outfitTone: number; mode: Mode; bg: string; frame: Frame; motion: MotionName | 'still';
}
export type PortraitPalette = Partial<Record<PaintKey, string | null>>;
export type PortraitSpec = PortraitTraits & PortraitPalette & {transparent?: boolean};
export type PortraitState = PortraitSpec & {seed: string; transparent: boolean};
export interface Shape {d: string; fill: string; stroke: string}
export interface InkPath extends Shape {width: number}
export interface RigLayer<P extends Shape> {
  name: string; anchor: Point; parent: string | null; motion: Motion;
  paths?: P[];
}
export type InkLayer = RigLayer<InkPath> & {paths: InkPath[]};
