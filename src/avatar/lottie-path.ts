import type {Point} from './portrait-types.ts';

const difference = (a: Point, b: Point): Point => [a[0]-b[0], a[1]-b[1]];
const towardsControl = (a: Point, b: Point): Point => [
  a[0]+(b[0]-a[0])*2/3, a[1]+(b[1]-a[1])*2/3,
];

// The renderers split compound paths before conversion.
export function pathToBezier(path: string) {
  const tokens = path.match(/[MLCQZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi) ?? [];
  const v: Point[] = [], i: Point[] = [], o: Point[] = [];
  let cursor = 0, c = false;
  const point = (): Point => {
    const x = Number(tokens[cursor++]), y = Number(tokens[cursor++]);
    if(!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Invalid path coordinate');
    return [x,y];
  };
  while(cursor < tokens.length){
    const command = tokens[cursor++];
    if(command==='Z'){ c=true; continue; }
    let next: Point, tangent: Point = [0,0];
    if(command==='M'||command==='L') next=point();
    else if(command==='C'||command==='Q'){
      const previous=v.at(-1);
      if(!previous) throw new Error('Curve without a starting point');
      let first=point(), second=point();
      if(command==='C') next=point();
      else {next=second;second=towardsControl(next,first);first=towardsControl(previous,first);}
      o[o.length-1]=difference(first,previous);
      tangent=difference(second,next);
    } else throw new Error('Unsupported path command: '+command);
    v.push(next);i.push(tangent);o.push([0,0]);
  }
  const first=v[0], last=v.at(-1);
  if(c&&v.length>1&&first&&last&&first[0]===last[0]&&first[1]===last[1]){
    v.pop();o.pop();
    const closingTangent=i.pop();
    if(closingTangent)i[0]=closingTangent;
  }
  return {v,i,o,c};
}
