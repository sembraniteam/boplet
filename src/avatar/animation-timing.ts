import type {Keyframe} from './portrait-types.ts';

export const ANIMATION_FPS = 30;
export const ANIMATION_FRAMES = 120;
export const ANIMATION_SECONDS = ANIMATION_FRAMES / ANIMATION_FPS;

export const easing = {x1:.42, y1:0, x2:.58, y2:1} as const;
export const svgSpline = '.42 0 .58 1';

export function easeProgress(progress: number): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  let lo = 0, hi = 1;
  for(let i = 0; i < 24; i++) {
    const t = (lo + hi) / 2, u = 1 - t;
    const x = 3*u*u*t*easing.x1 + 3*u*t*t*easing.x2 + t*t*t;
    if(x < progress) lo = t; else hi = t;
  }
  const t = (lo + hi) / 2;
  return 3*(1-t)*t*t + t*t*t;
}

export function sampleTrack(keys: readonly Keyframe[], frame: number): number[] {
  const first = keys[0];
  if (!first) return [];
  if (frame <= first[0]) return first.slice(1);
  const index = keys.findIndex(key => key[0] >= frame);
  if (index < 1) return (keys.at(-1) ?? first).slice(1);
  const previous=keys[index-1], following=keys[index];
  if(!previous||!following) return first.slice(1);
  const [start, ...left] = previous, [end, ...right] = following;
  const progress = easeProgress((frame-start)/(end-start));
  return left.map((value, i) => value+((right[i]??value)-value)*progress);
}
