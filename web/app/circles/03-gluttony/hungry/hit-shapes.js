import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
export function hungryDistance(p,props,x,y){
  const q=[x-p.x,y-p.y];
  if(p.kind===2800)return oval(q,0,-1,7.8,4.8);
  if(p.kind===2801)return bar(q,[-10,-1],[8,1],5);
  if(p.kind===2803)return bar(q,[-4,0],[4,-12],3.1);
  if(p.kind===2802)return bar(q,[-7,0],[7,0],2.7);
  return oval(q,0,0,3.2,2.6);
}
