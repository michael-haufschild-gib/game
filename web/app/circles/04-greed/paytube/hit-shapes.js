import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
export function payDistance(p,props,x,y){
  if(!p.visible)return Infinity;
  const q=[x-p.x,y-p.y];
  if(p.kind===2708)return oval(q,0,0,13,4.3);
  if(p.kind===2709)return bar(q,[0,-8],[0,6],3.2);
  if(p.kind===2710)return oval(q,0,-2,6.1,7.8);
  if(p.kind===2713)return bar(q,[-13,0],[14,1],3.5);
  if(p.kind===2714)return bar(q,[-5,3],[4,-2],2.3);
  if(p.kind===2704)return bar(q,[-5,-4],[5,3],3.4);
  return oval(q,0,0,4.6,4.2);
}
