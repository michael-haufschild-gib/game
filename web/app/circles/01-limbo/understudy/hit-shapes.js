import { bar,box,line,oval } from "../../../scenery/kit/contact-surfaces.js";
export function understudyDistance(p,props,x,y){
  const q=[x,y];
  if(p.kind===1700)return oval(q,p.x,p.y,8.2,5.1);
  if(p.kind===1701||p.kind===1702)return oval(q,p.x,p.y,4.8,3.9);
  if(p.kind===1703)return line(q,[[877,435],[881,453],[887,468],[905,468],[913,455],[913,435]],4.4);
  if(p.kind===1704)return Math.min(bar(q,[934,451],[936,442],4),box(q,929,441,940,445));
  return Infinity;
}
