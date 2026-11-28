import { spanDistance } from "../../../scenery/kit/shape-distance.js";

const wheel={x:547,y:324,r:10};
export function hookGrip(p) {
  return {x:p.x-26,y:p.y+15,rigged:false};
}
export function hookDistance(p,x,y) {
  return spanDistance(x,y,[p.x-42,p.y+29],[p.x,p.y])-3;
}
export function sumpGrip(gate) {
  return {x:wheel.x+wheel.r,y:347+(413-gate.y),rigged:true};
}
export function purchaseLine(gate) {
  const grip=sumpGrip(gate);
  return [[gate.x,gate.y-4],[wheel.x-wheel.r,wheel.y],[wheel.x,wheel.y-wheel.r],
    [grip.x,wheel.y],[grip.x,grip.y-5]];
}
export function pumpDistance(gate,x,y) {
  const d=Math.hypot(x-wheel.x,y-wheel.y)-wheel.r;
  const board=spanDistance(x,y,[gate.x,gate.y],[gate.x,gate.y+46])-4;
  return Math.min(d,board);
}
export function pullsReturn(scene,prop,x,y) {
  if(scene!==4 || prop.id!==2)return false;
  return x>=wheel.x+4 || Math.hypot(x-wheel.x,y-wheel.y)<=wheel.r+4;
}
