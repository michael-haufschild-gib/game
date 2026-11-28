import { bar, box, line, local, oval, xy } from "../../../scenery/kit/contact-surfaces.js";
import { lanternDistance } from "../../../scenery/kit/lamp-outlines.js";
import { fallPath } from "../../../scenery/practicals/prompt/lift-layout.js";
import { mouthHalf } from "./cradles.js";
import { archiveSkin } from "../../06-heresy/apparatus/outlines.js";
import * as ink from "./outlines.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
const sticks=ink.stickWidths.map((_,id)=>ink.stickOutline(id));
const page=q=>archiveSkin.distance(q);
const fixed={
  800:lanternDistance,802:page,804:q=>ink.frostIce.distance(q),
  812:q=>ink.dockBlock.distance(q),813:q=>ink.floesShoe.distance(q),816:q=>ink.frameLens.distance(q),
  817:q=>bar(q,[-13,12],[13,-7],5.6),818:q=>Math.min(line(q,[[-11,-5],[0,-5],[0,2]],4.7),bar(q,[-mouthHalf,3],[mouthHalf,3],4.1)),
  826:page,828:page,829:q=>bar(q,[-15,6],[12,-6],4.2),
  833:q=>line(q,[[-15,-1],[16,-2],[20,0],[22,6]],5.8),834:page,835:q=>oval(q,0,0,10,10),
  839:page,
};
function silver(p,props,at){
  const hub=props[0].kind===807?props[8]:props[7];
  const q=local(hub,...at,p.angle);
  return bar(q,[-34,2],[34,2],6);
}
function bowl(p,_,at){return ink.memoryBowl.distance(local(p,...at,p.angle));}
function spoon(p,props,at){
  if(props[0].kind===829)return bowl(p,props,at);
  const q=local(p,...at);
  return Math.min(oval(q,0,0,17,10),bar(q,[-6,2],[-23,8],2.4));
}
function frame(p,_,at){
  const x=34*Math.sin(p.angle),y=-34*Math.cos(p.angle),base=[455,357],tip=xy(p);
  return Math.min(bar(at,base,tip,10),line(at,[base,[455+x,357+y],[p.x+x,p.y+y],tip],6));
}
function floe(p,_,at){
  const q=local(p,...at,p.angle);
  return p.id===4?box(q,-125,0,138,13):box(q,-50,0,47,12);
}
function eye(p,props,at){
  if(props[0].kind!==821 || p.id<8 || p.id>12)return Infinity;
  const w=ink.stickWidths[p.id-8];
  return bar(at,[p.x-w,p.y-3],[p.x+w-1,p.y-4],6);
}
function brake(p,_,at){
  const chain=bar(at,[689,296],xy(p),1.4);
  return Math.min(chain,bar(local(p,...at),[-7,-5],[8,3],5.8));
}
function platen(p,_,at,state){
  const top=302+state.gate*36;
  return Math.min(ink.pressPlaten.distance([at[0]-533,at[1]-top]),bar(at,[536,260],[536,top],12));
}
function bell(p,props,at){
  const cast=ink.dockBell.distance(local(p,...at,p.angle));
  if(props[0].kind===833)return Math.min(cast,line(at,[[p.x,p.y-22],[391,212],[533,212],[536,260]],1.7));
  const hook=props[0].kind===800?[649,202]:[328,263];
  return Math.min(cast,bar(at,hook,[p.x,p.y-17],1.5));
}
const fittings={
  805:bell,806:bowl,807:(p,_,at)=>bar(at,[p.x,412],xy(p),6),808:silver,
  809:(p,_,at)=>bar(at,[680,383],xy(p),6),810:spoon,
  811:(p,_,at)=>line(at,[[260,386],[p.x-11,p.y+1],xy(p)],1.2),
  814:(p,props,at)=>line(at,[[713,322],[700,348],xy(p),xy(props[6])],2.4),
  815:floe,819:frame,820:(p,_,at)=>box(at,p.x-23,349,p.x+22,406),
  827:(p,_,at,state)=>bar(at,[p.x-15,p.y],[p.x+18,p.y+state.feederDepth*.22],4.7),
  832:(p,_,at)=>Math.min(box(at,546,325,569,333),oval(at,p.x,p.y,3.8,4)),
  837:brake,838:platen,840:eye,
  841:(p,_,at)=>p.state===2?box(at,p.x-6,p.y,p.x+6,p.y+22):oval(at,p.x,p.y+2,5,4),
  842:(p,_,at)=>Math.min(line(at,fallPath(p),1.9),bar(at,[p.x,p.y-9],[p.x,p.y+4],4.2)),
};
export function treacheryDistance(p,props,x,y,state){
  if(p.kind>=821 && p.kind<=825)return polygonDistance(...local(p,x,y,p.angle),sticks[p.id]);
  return fittings[p.kind]?.(p,props,[x,y],state)??fixed[p.kind]?.(local(p,x,y))??Infinity;
}
