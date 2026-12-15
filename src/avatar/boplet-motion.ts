import {ANIMATION_FRAMES} from './animation-timing.ts';
import type {Keyframe, Motion, MotionName} from './portrait-types.ts';
export const motionChoices: {id: MotionName; title: string; caption: string}[]=[
 {id:'curious',title:'Curious glance',caption:'Eyes track sideways while one brow lifts.'},
 {id:'delight',title:'Big smile',caption:'A head dip turns into a grin and a squint.'},
 {id:'surprise',title:'Surprised',caption:'Brows lift, eyes widen, and the mouth opens.'}
];
const track=(...keys: Keyframe[]): Keyframe[]=>keys;
export const poses: Record<string, Partial<Record<'head' | 'torso' | 'eyes' | 'brows' | 'mouth', Motion>>>={
 curious:{
  head:{r:track([0,0],[24,-3.5],[52,3.4],[76,2.5],[101,0],[ANIMATION_FRAMES,0])},
  eyes:{p:track([0,0,0],[20,-2,-1],[46,4.2,-1],[74,3,-1],[102,0,0],[ANIMATION_FRAMES,0,0]),s:track([0,100,100],[77,100,100],[80,102,10],[83,100,100],[ANIMATION_FRAMES,100,100])},
  brows:{r:track([0,0],[32,-6],[63,-5],[99,0],[ANIMATION_FRAMES,0]),p:track([0,0,0],[38,0,-2.1],[74,0,-1.6],[100,0,0],[ANIMATION_FRAMES,0,0])},
  mouth:{r:track([0,0],[38,-8],[66,-8],[102,0],[ANIMATION_FRAMES,0])}
 },
 delight:{
  torso:{r:track([0,0],[20,-1.5],[42,1.3],[74,.7],[99,0],[ANIMATION_FRAMES,0])},
  head:{p:track([0,0,0],[16,0,3],[39,0,-3],[61,0,-1],[96,0,0],[ANIMATION_FRAMES,0,0]),r:track([0,0],[15,-2.5],[41,3.8],[62,2.8],[99,0],[ANIMATION_FRAMES,0])},
  eyes:{s:track([0,100,100],[22,104,57],[40,111,26],[54,110,38],[78,102,68],[99,100,100],[ANIMATION_FRAMES,100,100])},
  brows:{p:track([0,0,0],[23,0,-2],[40,0,-3.3],[78,0,-1],[104,0,0],[ANIMATION_FRAMES,0,0])},
  mouth:{s:track([0,64,34],[20,82,64],[41,108,100],[72,103,88],[97,64,34],[ANIMATION_FRAMES,64,34])}
 },
 surprise:{
  torso:{p:track([0,0,0],[13,0,2],[32,0,-1.6],[61,0,0],[ANIMATION_FRAMES,0,0])},
  head:{p:track([0,0,0],[13,0,3],[28,0,-7],[48,0,-3],[76,0,-1],[102,0,0],[ANIMATION_FRAMES,0,0]),r:track([0,0],[15,-2],[32,1.8],[66,.5],[104,0],[ANIMATION_FRAMES,0])},
  brows:{p:track([0,0,0],[14,0,1],[29,0,-6],[48,0,-4.3],[77,0,-2],[103,0,0],[ANIMATION_FRAMES,0,0])},
  eyes:{s:track([0,100,100],[14,97,55],[30,121,133],[48,115,125],[81,103,110],[105,100,100],[ANIMATION_FRAMES,100,100])},
  mouth:{s:track([0,57,32],[12,54,25],[30,108,117],[48,97,101],[82,80,69],[106,57,32],[ANIMATION_FRAMES,57,32])}
 }
};
