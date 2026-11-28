import { bar,box,oval } from "../../../scenery/kit/contact-surfaces.js";
const paper=new Set([2100,2102]),rails=new Set([2105,2109]),pegs=new Set([2107,2108]);
export function seatDistance(p,props,x,y){
  if(p.visible===false)return Infinity;
  const q=[x-p.x,y-p.y];
  if(paper.has(p.kind))return box(q,-6.9,-4.1,6,5.3);
  if(rails.has(p.kind))return bar(q,[-5,0],[5,-1],3.2);
  if(pegs.has(p.kind))return bar(q,[0,0],[0,6],2.5);
  switch(p.kind){
    case 2101:return bar(q,[0,0],[0,-7],2.7);
    case 2103:return bar(q,[-5,3],[5,-3],3.2);
    case 2106:case 2110:return oval(q,0,0,4.2,3.1);
    case 2112:return bar(q,[-4,3],[3,-3],3);
    case 2118:return box(q,-7,-1,7,15);
    default:return Infinity;
  }
}
