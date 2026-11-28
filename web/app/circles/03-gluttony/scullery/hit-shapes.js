import { bar,box,oval } from "../../../scenery/kit/contact-surfaces.js";
export function sculleryDistance(p,props,x,y){
  if(p.visible===false)return Infinity;
  const q=[x-p.x,y-p.y];
  switch(p.kind){
    case 1800:case 1807:return oval(q,0,-1,12.5,5.7);
    case 1801:return oval(q,0,-4.8,9.5,8.2);
    case 1804:return Math.min(oval(q,0,-2,13,6),bar(q,[-8,-14],[8,-15],2.5));
    case 1810:return oval(q,0,0,4.1,3.4);
    case 1811:return bar(q,[0,0],[-3,9],2.8);
    case 1812:return Math.min(bar(q,[-8,8],[0,0],3.2),bar(q,[0,0],[17,-2],4.1));
    case 1813:return box(q,-12,-51,8,0);
    case 1815:return oval(q,0,-1,10,4.7);
    case 1817:return bar(q,[-2,-7],[0,2],3.1);
    default:return Infinity;
  }
}
