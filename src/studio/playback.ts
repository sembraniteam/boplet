import {ANIMATION_FPS, ANIMATION_FRAMES} from '../avatar/animation-timing.ts';

export function createPlayback(autoPlay: boolean, now = () => performance.now()) {
 let playing = autoPlay;
 let position = 0;
 let started = now();
 const current = () => {
  if (!playing) return position;
  const elapsedFrames = Math.floor(Math.max(0, now()-started)*ANIMATION_FPS/1000);
  return (position+elapsedFrames)%ANIMATION_FRAMES;
 };
 return {
  get playing(){return playing;},
  get position(){return position;},
  current,
  play(frame: number){
   position = frame;
   started = now();
   playing = true;
  },
  pause(frame = current()){
   position = frame;
   playing = false;
  },
 };
}
