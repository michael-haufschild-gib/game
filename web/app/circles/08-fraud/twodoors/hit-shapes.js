import { bar,box,oval } from "../../../scenery/kit/contact-surfaces.js";
const cards=new Set([3215,3231,3232]);
const metal=new Set([3220,3221,3222,3223,3226]);
function folded(p,q){
  const hinge=p.kind===3200?887:67,edge=hinge-p.x;
  return box(q,Math.min(-2,edge),-1,Math.max(2,edge),22);
}
function proofDistance(p,q){
  const k=p.kind;
  if(k===3230)return box(q,-55,-22,57,20);
  if(k===3227){
    const stowed=box(q,-9,-9,9,8);
    return p.state===2?Math.min(stowed,box(q,-116,-71,5,-25)):stowed;
  }
  if(k===3206)return Math.min(bar(q,[0,0],[-1,-43],3),bar(q,[-15,-46],[14,-47],4.6),oval(q,0,-2,6,4));
  if(k===3208||k===3209)return box(q,-24,-.5,24,8);
  return Infinity;
}
export function doorDistance(p,_props,x,y){
  if(!p.visible)return Infinity;
  const q=[x-p.x,y-p.y],k=p.kind;
  if(k===3200||k===3203)return folded(p,q);
  if(k===3207){
    const seam=791+19*((p.x-757)/79)-p.x;
    return box(q,Math.min(-2,seam),-1.5,Math.max(3,seam),14);
  }
  if(cards.has(k))return box(q,-8,-5,8,5);
  if(metal.has(k))return box(q,-8,-4,8,2);
  if(k===3216||k===3217)return bar(q,[-11,0],[11,0],4.5);
  if(k===3218)return oval(q,0,0,12,5);
  return Math.min(proofDistance(p,q),oval(q,0,0,5,4.2));
}
