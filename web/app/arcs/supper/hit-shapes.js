import { bar, box, cutout, line, local, oval, xy } from "../../scenery/kit/contact-surfaces.js";
import { feltEdge,parcelFit,potTilt,rollerFit } from "./kneading-stock.js";

function spoon(q){
  return Math.min(bar(q,[-3,2],[12,-8],3.2),oval(q,-4,2,6.5,3.3));
}
function pot(q,jar=false){
  const w=jar?10:15,h=jar?19:21;
  return Math.min(oval(q,0,-h,w+1,3.2),box(q,-w+2,-h,w-2,-2),
    line(q,[[w-2,-h+2],[w+4,-h+3],[w+3,-h+8],[w-2,-h+8]],1.3));
}
const bowlWall=cutout("M -15 -21 Q -16.1 -12.2 -13.8 -5.5 Q -12.1 -.6 -9 1 L 10 1 Q 16 -1.9 15.5 -10.5 Q 15.6 -16 15 -21 Z");
function brothPot(q){
  return Math.min(oval(q,0,-4,16,3),bowlWall.distance([q[0],q[1]-17]),
    line(q,[[13,-2],[19,-1],[18,4],[13,4]],1.3));
}
export function supperMouth(p,x,y){
  if(!p?.visible || p.kind!==1205)return null;
  return oval([x-p.x,y-p.y],0,-4,16,3)<=.8?p:null;
}
function shaft(p,_,at){
  const rise=Math.tan(p.angle)*48,front=[p.x-1,p.y-(p.kind===1216?5:4)];
  const rear=[front[0]-48,front[1]-rise];
  return bar(at,[rear[0]-4,rear[1]],[front[0]+4,front[1]],3.5);
}
function liftingEye(p,props,at){
  const shaftProp=props.find(item=>item.kind===1216),beam=props.find(item=>item.kind===1212);
  if(beam?.state!==2 || beam.x!==72 || !shaftProp || shaftProp.x>111.6)return Infinity;
  const fraction=(p.x-106)/103;
  const below=shaftProp.y-5+48*(fraction-1)*Math.tan(shaftProp.angle);
  const x=shaftProp.x-49+48*fraction;
  return line(at,[xy(p),[x+3,below-12],[x,below-3]],1.1);
}
function gutter(p,_,at){
  return line(at,[[99,332],[102,313],xy(p),[218,313],[218,335]],2);
}
function shelter(p,_,at){
  return Math.min(line(at,[[224,397],[225,326],[268,320],[272,395]],3.4),
    line(at,[[218,327],[243,317],[278,318]],5.5),bar(at,[242,338],[269,335],1.2));
}
function trestle(p,_,at){
  return Math.min(line(at,[[900,422],[904,383],[916,422]],3.2),line(at,[[919,422],[924,383],[934,422]],3.8));
}
function batch(p,parts,at){
  const pot=parts.find(q=>q.kind===1205);
  return feltEdge("parcel",parcelFit(0,0),local(p,...at,potTilt(p,pot)));
}
const fixed={
  1200:q=>oval(q,1,0,9,10),1202:q=>feltEdge("pin",rollerFit(0,0),q),
  1203:q=>oval(q,0,0,4.5,3.4),1204:spoon,1205:brothPot,
  1206:q=>oval(q,0,1,7,3),1207:q=>oval(q,0,1,7,3),1209:q=>oval(q,0,0,15,3.2),
  1210:q=>pot([q[0],q[1]-17]),1211:q=>pot([q[0],q[1]-16],true),1212:q=>bar(q,[-15,4],[14,-4],4),
  1213:q=>line(q,[[-5,12],[0,0],[6,3]],3),1214:q=>line(q,[[-8,-13],[-6,3],[4,4],[8,-12]],2.8),
  1217:spoon,1219:q=>line(q,[[-5,3],[0,0],[6,1]],2.4),
  1222:q=>line(q,[[-4,0],[-1,3],[3,0]],1.4),
};
const assembly={
  1201:(p,_,at)=>line(at,[[111,360],[133,365],xy(p)],3),1208:gutter,
  1215:liftingEye,1216:shaft,1218:shaft,1220:shelter,1221:batch,1223:trestle,
};
export function supperDistance(p,props,x,y){
  return assembly[p.kind]?.(p,props,[x,y])??fixed[p.kind]?.(local(p,x,y))??Infinity;
}
