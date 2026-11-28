import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
export function curtainDistance(p,props,x,y){
  if(p.visible===false)return Infinity;
  const q=[x-p.x,y-p.y];
  if(p.kind===2309){
    const half=p.handle===1 || p.y>450?35:19,dx=Math.cos(p.angle)*half,dy=Math.sin(p.angle)*half;
    return bar(q,[-dx,-dy],[dx,dy],3.1);
  }
  if(p.kind===2303)return bar(q,[-4,-6],[4,3],2.4);
  if([2300,2305,2306,2307,2310].includes(p.kind))return bar(q,[-6,1],[6,-1],2.6);
  return oval(q,0,0,3.8,2.8);
}
