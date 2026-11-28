import { sheetEdge } from "../witness-lantern/fit.js";

// The public rubbing keeps the paper coordinates used under the lantern.
// x,y denote its centre on the board; the brass spring in the earlier
// projection held (0,0) on the original fibre, twelve units left of centre.
export const desk={x:662,y:352},start=692,quay=851;
const clamp=t=>Math.max(0,Math.min(1,t));
export const smooth=t=>{const v=clamp(t);return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;

function local(s,u,v){
  const x=(u-12)*1.18*s.sx,y=v*1.04*s.sy,c=Math.cos(s.angle),n=Math.sin(s.angle);
  return [x*c-y*n,x*n+y*c];
}
export function pointOnPrint(s,u,v){
  const [dx,dy]=local(s,u,v);
  return {x:s.x+dx,y:s.y+dy};
}
function finishing(s){
  return {...s,near:pointOnPrint(s,24,12),far:pointOnPrint(s,38,2),release:pointOnPrint(s,17,12),
    outline:{x:s.x,y:s.y,points:sheetEdge.map(([u,v])=>local(s,u,v))}};
}
function fromSpring(contact){
  const age=contact.progress;
  const shift=smooth((age-.30)/.70);
  const held={x:644+contact.x-649,y:353+contact.y-365};
  return finishing({x:mix(held.x,desk.x,shift),y:mix(held.y,desk.y,shift),
    sx:mix(1/1.18,1,shift),sy:mix(1/1.04,1,shift),angle:-.045*Math.sin(shift*Math.PI)});
}
export function openedPrint(foot,floor,fold,contact){
  if(contact)return fromSpring(contact);
  const across=smooth((foot-start)/24);
  // Ada tilts the printed sleeve about her thumb as Mara spreads its edge.
  // Its projection narrows, while the thumb's actual world position holds.
  const anchorX=desk.x+14.16+foot-start-3*across;
  const anchorY=desk.y+12.48+(floor-423)+7*across;
  const s={angle:-.15*fold-.055*across,sx:1-.15*fold,sy:1-.08*across};
  const [dx,dy]=local(s,24,12);
  return finishing({...s,x:anchorX-dx,y:anchorY-dy});
}
