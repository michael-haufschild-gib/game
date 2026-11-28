import { polygonDistance,spanDistance } from "../../../scenery/kit/shape-distance.js";
import { piercings,profiles } from "./cuts.js";
import { chapelPart,toPaper } from "./geometry.js";
import { edgeDistance,fetchCut } from "./stock.js";

function firstEdge(a,q){
  for(const [u,v,rx,ry] of piercings[a.key]??[]){
    const r=Math.hypot((q[0]/a.w-u)/rx,(q[1]/a.h-v)/ry);
    if(r<1)return (1-r)*Math.min(rx*a.w,ry*a.h);
  }
  return polygonDistance(...q,profiles[a.key].map(([u,v])=>[u*a.w,v*a.h]));
}
export function chapelDistance(p,props,x,y){
  if(p.id===6)return Math.max(0,spanDistance(x,y,[p.x,p.y-11],[p.x,p.y])-2.1);
  const a=chapelPart(p,props);
  if(!a)return Infinity;
  const q=toPaper(a,x,y),cut=fetchCut(a.key);
  const material=cut?edgeDistance(cut.rows,a.w,a.h,q):firstEdge(a,q);
  if(p.id===5)return Math.min(material,Math.max(0,spanDistance(x,y,[640,321],[p.x,p.y])-2.8));
  if(p.id===0)return Math.min(material,Math.max(0,spanDistance(x,y,[a.x,a.y],[p.x,p.y])-1.8));
  return material;
}
