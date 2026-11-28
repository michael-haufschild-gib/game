import { bar,cutout } from "../../../scenery/kit/contact-surfaces.js";

export const leatherLip=cutout("M383 327Q377 325 375 322L374 338Q377 333 383 332Z");
export function folioEyeDistance(x,y){
  const point=[x,y];
  return Math.min(leatherLip.distance(point),bar(point,[382,328],[393,330],3),
    bar(point,[393,330],[393,346],3));
}

export function folioPeering(s){
  if(s.scene!==39 || s.facing!==1 || s.showMara===false || !s.waterfolio)return 0;
  if(s.action && s.action.propId!==10)return 0;
  const still=Math.max(0,1-Math.abs(s.locomotion?.vx??0)/50);
  const proximity=Math.max(0,1-Math.abs(s.actorX-371)/9);
  return still*proximity*Math.max(0,1-Math.abs(s.floorY-423)/6);
}
