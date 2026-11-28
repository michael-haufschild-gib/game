import { polygonDistance,unrotate } from "../../../scenery/kit/shape-distance.js";
import { bar,box,line,oval } from "../../../scenery/kit/contact-surfaces.js";
export const tagEdge=[[-3,-7.3],[25,-7.5],[31,-3.6],[30.8,6.5],[-3.9,7],[-9,.5]];
export const chuteEdge=[[-20,-8],[17,-7],[7,16],[-5,16]];
export const leafEdge=[[-31,-1],[-22,-8],[-10,-5],[-12,1],[-22,5]];
export function border(c,edge){
  c.beginPath();c.moveTo(...edge[0]);for(const point of edge.slice(1))c.lineTo(...point);c.closePath();
}
export function grainDistance(p,x,y){
  const q=[x-p.x,y-p.y];
  if(p.id===13)return Math.min(polygonDistance(...q,chuteEdge),oval(q,-1,-7,18,4.6),
    line(q,[[-1,13],[6,13],[5,20],[1,22]],1.75));
  if(p.id===10)return polygonDistance(...q,leafEdge);
  if(p.id<6 || p.id>8)return Infinity;
  const at=p.state===2?unrotate(x,y,{...p,angle:-.82}):q;
  return Math.min(polygonDistance(...at,tagEdge),box(q,-11,-4.5,13,3.5),
    bar(q,[-11,-15],[-9,-6],1.2),bar(q,[-9,-6],[-2,-1],1.2));
}
