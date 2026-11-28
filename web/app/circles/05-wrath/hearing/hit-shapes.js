import { bar,box,oval } from "../../../scenery/kit/contact-surfaces.js";

export function hearingDistance(p,props,x,y){
  const q=[x-p.x,y-p.y];
  switch(p.kind){
    case 2200:case 2201:return bar(q,[-6,1],[6,-1],5);
    case 2202:return box(q,-14,-8,14,7);
    case 2203:return bar(q,[-8,3],[7,-4],5);
    case 2204:return bar(q,[-5,-5],[5,4],4.5);
    case 2205:return oval(q,0,0,13,10);
    case 2206:return bar(q,[-9,2],[8,-2],5);
    default:return Infinity;
  }
}
