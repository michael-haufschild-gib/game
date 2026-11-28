import { bar, box, line, local, oval, point, xy } from "../../../scenery/kit/contact-surfaces.js";
import { lanternDistance } from "../../../scenery/kit/lamp-outlines.js";
import { folioEyeDistance } from "../waterfolio/acting.js";
import { chapelDistance } from "../chapel-stock/touch.js";
import * as ink from "./outlines.js";

function figure(q) {
  return Math.min(ink.clerkBody.distance(q),ink.clerkHead.distance(q),ink.clerkHand.distance(q),
    line(q,[[7,-6],[14,-17],[24,-18],[31,-23]],3.8),line(q,[[-7,13],[-11,31],[-17,36]],4));
}
function chair(q){
  return Math.min(line(q,[[-9,25],[-11,-18],[-8,-27],[-14,-35]],4),bar(q,[12,-5],[14,24],5),
    bar(q,[-16,-3],[17,-3],7));
}
const leaf=q=>ink.archiveSkin.distance(q);
const loose={
  500:q=>box(q,-6,-12,7,11),502:leaf,504:q=>ink.burialShoe.distance(q),
  513:leaf,515:leaf,516:chair,517:figure,
  519:q=>box(q,-9,-9,9,6),522:q=>ink.waterStrip.distance(q),524:leaf,526:leaf,529:leaf,
  530:q=>ink.bellKey.distance(q),531:q=>ink.bellTab.distance(q),
};
function card(p,props,at) {
  if(props[0].kind===512 && p.id===6)return box(at,636,289,695,361);
  return leaf(local(p,...at));
}
function mirror(p,_,at) {
  const hub=p.id===0?point(418,356):point(540,262);
  return ink.scripturesSilver.distance(local(hub,...at,p.angle));
}
function carriage(p,_,at){
  return Math.min(bar(at,[p.x-15,383],[p.x-11,343],5),bar(at,[p.x-16,p.y-3],[p.x+18,p.y-3],4.3),
    oval(at,p.x-12,p.y,4.3,4.3),oval(at,p.x+12,p.y,4.3,4.3));
}
function cuff(p,_,at){
  if(p.id===3)return line(at,[[689,277],[p.x+3,275],[705,281]],3);
  return p.id>=6?bar(at,[647,p.y],[689,p.y],1.4):Infinity;
}
function stud(p,props,at){
  if(props[0].kind===520 && p.id>=8)return bar(at,[p.x-30,p.y],[p.x+26,p.y],1.5);
  return Infinity;
}
function cords(p,_,at){return line(at,[xy(p),[p.x,265],[691,265],[680,245]],1.7);}
const fittings={
  501:(p,props,at)=>lanternDistance(local(p,...at),props[0].kind===529?-1:1),
  503:(p,_,at)=>bar(at,[579,366],xy(p),8),
  505:(p,_,at)=>ink.burialLid.distance(local(p,...at,p.angle)),
  510:card,511:(p,props,at)=>props[0].kind===525?ink.handCover.distance(local(p,...at)):leaf(local(p,...at)),
  512:mirror,514:(p,props,at)=>bar(at,xy(props[6]),xy(p),5.4),518:cuff,
  521:(p,_,at)=>bar(at,[338,389],xy(p),4),523:(_,__,at)=>ink.waterJar.distance(at),
  525:(p,props,at)=>ink.handPane.distance(local(point(props[2].x,336),...at,p.angle*.18)),
  527:carriage,528:(p,_,at)=>p.id===3?ink.archiveHand.distance(local(p,...at)):ink.archiveTurnip.distance(local(p,...at)),
  532:(p,_,at)=>bar(at,xy(p),[429,335],4.3),533:(p,_,at)=>bar(at,[p.x-6,226],[p.x-4,p.y],4),
  534:cords,535:stud,536:(p,props,at)=>bar(at,xy(p),xy(props[p.id+3]),4.5),
};
export function heresyDistance(p,props,x,y){
  if(props[0].kind===506 && p.id<8)return chapelDistance(p,props,x,y);
  if(p.kind===543)return folioEyeDistance(x,y);
  return fittings[p.kind]?.(p,props,[x,y])??loose[p.kind]?.(local(p,x,y))??Infinity;
}
