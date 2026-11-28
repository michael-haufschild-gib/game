import { bar,line,oval } from "../../../scenery/kit/contact-surfaces.js";
import { breadlineBurlap,breadlineWire,dishDistance,kitchenParchment } from "../apparatus/outlines.js";
import { grainDistance } from "./outlines.js";
import { ironDistance } from "./scale.js";

export { balanceGrip } from "./scale.js";
export const basketGrip=p=>({x:p.x-22,y:p.y-6,rigged:false});
const basketBail=[[-21,-6],[0,-27],[20,-6]];
const paintedOrder=[9,10,8,7,6,4,3,2,1,0,5,13,12,11];
function basket(p,q){
  const hull=Math.min(breadlineWire.distance(q),line(q,basketBail,1.4),oval(q,0,-6,23,3.1));
  if(p.state===1 || Math.abs(p.x-559)>1)return hull;
  return Math.min(hull,bar(q,[0,17],[0,30],1.1),line(q,[[-5,31],[-1,33],[6,32]],4.5));
}
const stud=q=>Math.max(0,Math.hypot(...q)-5.5);
function receiver(p,q,state,x,y){
  const peg=Math.min(stud(q),bar([x,y],[p.x,273],[p.x,p.y],1.6));
  return p.id===12?Math.min(peg,ironDistance(state,x,y)):peg;
}
export function breadDistance(p,x,y,state){
  const q=[x-p.x,y-p.y];
  if(p.id<2)return basket(p,q);
  if(p.id<5)return breadlineBurlap.distance(q);
  if(p.id===5)return Math.min(stud(q),bar([x,y],[p.x,343],[p.x,405],5.3));
  if(p.id===9)return kitchenParchment.distance(q);
  if(p.id===10)return Math.min(dishDistance(q),grainDistance(p,x,y));
  if(p.id===11 || p.id===12)return receiver(p,q,state,x,y);
  return grainDistance(p,x,y);
}
// Let the bag cover its slings, the lettered brass cover its bag, and the
// real exposed gauge retain the strip that can still be felt beside the tag.
export function breadFront(state,props,x,y){
  if(state.scene!==15)return null;
  for(const id of paintedOrder){
    const p=props[id];
    if(p?.visible && breadDistance(p,x,y,state)===0)return p;
  }
  return null;
}
