import { hookDistance,pumpDistance } from "./sump-purchase.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import { bagDistance } from "../../../scenery/kit/bag-cloth.js";
import { rodEnds } from "../../../scenery/kit/mating.js";
import { braceEnds,flatOutline } from "./carpenter-layout.js";
import { polygonDistance,spanDistance,unrotate } from "../../../scenery/kit/shape-distance.js";

const door=[[-33,53],[-30,-34],[-23,-44],[-15,-51],[-5,-54],[8,-53],[19,-49],[27,-43],[33,-33],[33,53]];
const rect=(x,y,l,t,r,b)=>Math.hypot(Math.max(l-x,0,x-r),Math.max(t-y,0,y-b));
const box=(l,t,r,b)=>(p,x,y)=>rect(x-p.x,y-p.y,l,t,r,b);
const beam=(x1,y1,x2,y2,r)=>(p,x,y)=>spanDistance(x-p.x,y-p.y,[x1,y1],[x2,y2])-r;

function swingingSeat(p,x,y){
  const [u,v]=unrotate(x,y,{...p,y:p.y+23});
  return Math.min(rect(u,v,-15,-46,15,4),rect(x-p.x,y-p.y,-11,20,11,46));
}
function cradle(p,x,y) {
  const u=x-p.x,v=y-p.y;
  return Math.min(rect(u,v,-27,2,27,15),spanDistance(u,v,[-1,-38],[-27,4])-1.8,
    spanDistance(u,v,[0,-38],[27,4])-1.8);
}
const shapes={
  0:box(-24,-12,24,13),1:cradle,2:box(-11,-81,11,38),3:box(-20,-11,20,9),
  4:(p,x,y)=>lampDistance([x-p.x,y-p.y]),5:swingingSeat,6:box(-116,-64,116,64),7:box(-4,-23,4,68),
  10:box(-30,-4,30,4),11:box(-14,-3,22,3),
  12:box(-31,5,40,12),17:box(-10,0,10,6),18:beam(-28,29,7,-7,2.7),20:box(-4,3,4,46),
  21:beam(-36,0,31,-2,4.5),22:box(-13,-15,13,8),26:box(-16,-15,16,10),
  27:box(-9,-43,9,0),29:box(-34,-49,34,-2),30:box(-2,-8,2,12),32:box(-19,-6,19,7),
};

function adjustable(p,props,x,y) {
  if(p.kind===15)return polygonDistance(...unrotate(x,y,p),flatOutline);
  if(p.kind===13 || p.kind===14)return spanDistance(x,y,...braceEnds(p))-3.5;
  if(p.kind===16)return polygonDistance(x,y,door.map(([u,v])=>[p.x+27+u*Math.cos(p.angle),p.y+12+v]));
  if(p.kind===24)return Math.min(spanDistance(x,y,[469,311],[p.x,p.y])-3.5,
    spanDistance(x,y,[p.x,p.y],[props[5].x,props[5].y])-2.8);
  if(p.kind===25)return spanDistance(x,y,...rodEnds(p))-2.4;
  if(p.kind===31)return rect(...unrotate(x,y,p),-61,-5,64,5);
  return Infinity;
}

function sumpPart(p,x,y) {
  if(p.kind===18)return hookDistance(p,x,y);
  if(p.kind===20)return pumpDistance(p,x,y);
  if(p.kind===23 && p.id===5)return rect(x,y,433,289,445,422);
  if(p.kind===19)return spanDistance(x,y,[p.x-4,p.y],[349,266])-3;
}
export function limboDistance(scene,p,props,x,y,state) {
  if(p.kind===8 || p.kind===9)return bagDistance(state,p,x,y);
  const sump=scene===4?sumpPart(p,x,y):undefined;
  if(sump!==undefined)return sump;
  if(scene===6 && p.kind===51)return Math.min(rect(x-p.x,y-p.y,-13,28,13,43),
    spanDistance(x,y,[p.x,p.y],[p.x,p.y+32])-2);
  return shapes[p.kind]?.(p,x,y) ?? adjustable(p,props,x,y);
}
