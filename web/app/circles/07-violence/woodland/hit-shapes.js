import { bar,line,local,oval } from "../../../scenery/kit/contact-surfaces.js";
export function woodlandDistance(p,props,x,y){
  if(p.visible===false)return Infinity;
  const q=[x,y],at=local(p,x,y);
  switch(p.kind){
   case 1500:return line(at,[[-9,0],[-7,-5],[0,-8],[6,-4],[7,1],[3,5],[-3,5],[-9,0],[-13,6]],2.7);
   case 1501:case 1502:return bar(at,[-3,-6],[2,7],3.8);
   case 1503:return Math.min(bar(q,[p.x-28,281],[p.x+27,280],5),bar(q,[p.x,353],[p.x,386],1.9));
   case 1504:return oval(q,p.x,349,10,4);
   case 1505:return Math.min(oval(q,p.x,400,9,7),bar(q,[p.x-9,396],[p.x+10,396],4));
   case 1506:return oval(q,p.x,371,10,4.5);
   default:return Infinity;
  }
}
