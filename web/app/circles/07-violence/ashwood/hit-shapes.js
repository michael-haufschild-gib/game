import { bar, box, line, local, oval, point, xy } from "../../../scenery/kit/contact-surfaces.js";
import { hornOutline, latchOutline, paneOutline, puntOutline } from "./outlines.js";

function fork(p,q){
  const divide=(p.x-665)/82-.5;
  return Math.min(oval(q,p.x,376,7,4.2),line(q,[[p.x,376],[p.x,361],[705+divide*26,347]],1.45),
    bar(q,[702,336],[705+divide*30,352],6));
}
function sight(p,q){
  const glasses=({770:[766,778],153:[147,161]})[p.x]??[p.x];
  const backing=glasses.map(x=>box(q,x-7,311,x+7,367));
  if(p.x===131)backing.push(box(q,73,288,87,344));
  return Math.min(...backing);
}
function windows(q){
  return Math.min(paneOutline.distance(q),bar(q,[142,311],[143,378],6.3),bar(q,[250,311],[251,378],6.3),bar(q,[138,376],[254,376],8));
}
function workingBoat(p,q,s) {
  const side=p.kind===1102?1:2;
  const latch=latchOutline.distance(local(p,...q,p.state===2?-.18:.40));
  if(!s || s.passenger===side)return latch;
  const x=side===1?169:795,top=409-32*s.water[side+2];
  const eye=[side===1?203:759,top-(side===1?13:15)];
  return Math.min(latch,puntOutline.distance(local(point(x,top-3),...q)),
    bar(q,xy(p),eye,1.4),bar(q,[eye[0],top],eye,3.3),oval(q,...eye,3.7,2.5));
}
export function ashwoodDistance(p,props,x,y,state={}){
  if(p.visible===false)return Infinity;
  const q=[x,y];
  switch(p.kind){
    case 1100:return bar(q,[91,p.y],[108,p.y-3],5.5);
    case 1101:return fork(p,q);
    case 1102:case 1103:return workingBoat(p,q,state.ashwood);
    case 1104:return line(q,[xy(p),[p.x+3,p.y+6],[p.x-3,p.y+7],[p.x-5,p.y+4],[p.x+1,p.y+1],[237,354],[251,347]],1.6);
    case 1105:return sight(p,q);
    case 1106:return windows(q);
    case 1107:return hornOutline.distance(local(p,x,y));
    default:return Infinity;
  }
}
