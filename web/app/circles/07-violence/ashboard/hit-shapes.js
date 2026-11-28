import { spanDistance } from "../../../scenery/kit/shape-distance.js";
export function ashboardDistance(p,props,x,y){
  if(p.kind===2600)return spanDistance(x,y,[p.x-9,p.y-3],[p.x+8,p.y+1])-2.8;
  if(p.kind===2601)return spanDistance(x,y,[p.x-9,p.y+4],[p.x+7,p.y-3])-3;
  if(p.kind===2602)return Math.hypot(x-p.x,y-p.y)-3.6;
  return Infinity;
}
