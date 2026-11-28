import { spanDistance } from "../../../scenery/kit/shape-distance.js";

export function tailLine(p,scene){
  if(p.kind===1600)return [[p.x,scene===10?257:252],[p.x,p.y-7],[p.x+3,p.y]];
  if(p.kind===1601)return [[p.x,307],[p.x,p.y-7],[p.x+3,p.y]];
  if(p.kind===1602)return [[p.x-8,p.y-25],[p.x-10,p.y-3],[p.x-6,p.y+3],[p.x+6,p.y+3],[p.x+10,p.y-4],[p.x+6,p.y-25]];
  if(p.kind===1604)return [[p.x-5,p.y-12],[p.x-7,p.y],[p.x,p.y+6],[p.x+7,p.y],[p.x+4,p.y-12]];
  if(p.kind===1605)return [[p.x-6,p.y-2],[p.x+8,p.y+1]];
  return [];
}
export function windDistance(p,_props,x,y,state){
  const line=tailLine(p,state.scene);
  return Math.min(...line.slice(1).map((b,i)=>spanDistance(x,y,line[i],b)-1.8));
}
