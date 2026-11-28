import { bar,box,oval } from "../../../scenery/kit/contact-surfaces.js";
export function courtDistance(p,props,x,y) {
  const q=[x-p.x,y-p.y];
  if(p.kind===2400)return Math.min(bar(q,[-7,5],[-7,-5],3.1),bar(q,[-7,5],[9,5],3.1));
  if(p.kind===2408)return box(q,-18,-7,18,7);
  if(p.kind===2412)return box(q,-10,-7,10,7);
  if(p.kind===2407)return bar(q,[-8,1],[5,-1],3.4);
  return oval(q,0,0,4.5,3.3);
}
