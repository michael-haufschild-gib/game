import { floorHeight,supportAt } from "../../game/journey/ground.js";

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export const SPACE=48;
// The live ground rule (WALL_STEP): a larger rise or drop needs a ladder or a leap.
const STEP=7;
const guideSole=(trail,at)=>trail.wasm.sole_height?.(1,at)??trail.soleHeight?.(at)??423;
// A standoff Silvio reaches on his own boots, without leaving the tread he is on.
export function walkable(trail,from,to){
  const steps=Math.ceil(Math.abs(to-from)/4);
  let last=guideSole(trail,from);
  for(let i=1;i<=steps;i++){
    const y=guideSole(trail,from+(to-from)*i/steps);
    if(Math.abs(y-last)>=STEP)return false;
    last=y;
  }
  return true;
}
function dryFoot(trail,x){
  const piece=supportAt(trail,x);
  if(!piece)return false;
  if(piece.kind===0 || piece.kind===2)return true;
  const top=trail.soleHeight?.(x);
  const high=piece.kind===4?piece.waterline:Infinity;
  return Number.isFinite(top) && top<Math.min(floorHeight(piece,x)-2,high);
}
export function waitOn(trail,x,side){
  const bank=trail.x,last=trail.wasm.guide_get(0);
  for(const direction of [side,-side]){
    for(const step of [0,10,24]){
      const at=clamp(x+direction*(SPACE+step),42,trail.gate);
      if(Math.abs(at-bank)>=SPACE-1 && dryFoot(trail,at-3) && dryFoot(trail,at+3) && walkable(trail,last,at))return at;
    }
  }
  return dryFoot(trail,last)?last:clamp(x+side*SPACE,42,trail.gate);
}
export function berth(j,d,side){
  const m=j.trail.x,lo=j.wasm.actor_get(16)+4,hi=j.wasm.actor_get(17)-4;
  if(hi<=lo)return d;
  const one=clamp(m+side*SPACE,lo,hi),two=clamp(m-side*SPACE,lo,hi);
  const x=Math.abs(one-m)>=Math.min(SPACE,Math.abs(two-m))?one:two;
  return {x,y:j.trail.soleHeight?.(x)??d.y};
}
export function canPass(trail,x,mode){
  if(mode>2)return false;
  return [x-5,x+5].every(at=>dryFoot(trail,at)) && Math.abs(guideSole(trail,x+5)-guideSole(trail,x-5))<8;
}
export function differentLevels(j,x,dx){
  if(dx>84 || !j.trail.soleHeight)return false;
  const upper=j.trail.soleHeight(x),other=j.wasm.sole_height(1,x);
  return Math.abs(upper-other)>19;
}
export function railQueue(j,g,target,side) {
  const mara=j.wasm.actor_get,guide=j.wasm.guide_get;
  const rail=mara(7);
  if(![5,6].includes(mara(4)) || Math.abs(rail-g)>124)return null;
  const mode=guide(4);
  if([5,6].includes(mode))return guide(7)+guide(5)*38;
  if((target-rail)*side>SPACE || mode===3 || mode===4)return null;
  return waitOn(j.trail,rail,side);
}
