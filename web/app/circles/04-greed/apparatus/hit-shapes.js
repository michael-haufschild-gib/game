import { bar, box, line, local, oval, xy } from "../../../scenery/kit/contact-surfaces.js";
import { bench,chestDistance,drawerDistance,earDistance,nestedDistance } from "../weighing/geometry.js";
import * as ink from "./outlines.js";

const slip=q=>ink.foundrySlip.distance(q);
function pan(p,_,at){
  const q=local(p,...at);
  return Math.min(earDistance(q,p.id===0?-1:1),ink.balanceBowl.distance([q[0],q[1]-14]),oval(q,0,14,28,3.8),
    bar(q,[0,-51],[-25,14],1.3),bar(q,[0,-51],[24,13],1.3));
}
function cage(q){
  return Math.min(ink.wheelRoof.distance(q),box(q,-23,-16,23,16),bar(q,[-24,16],[25,16],4));
}
function trolley(q){
  return Math.min(bar(q,[-32,-4],[32,-4],7),line(q,[[-32,-5],[-33,-12],[-27,-14]],2),
    oval(q,-20,2,10,10),oval(q,20,2,10,10));
}
const small={
  301:q=>box(q,-5,-6,5,6),302:chestDistance,303:nestedDistance,
  307:q=>oval(q,0,0,10,10),310:q=>ink.leverCupboard.distance(q),311:q=>ink.leverTriangle.distance(q),
  312:q=>ink.foundryWedge.distance(q),318:cage,321:q=>oval(q,0,0,5.5,5.5),
  322:q=>oval(q,0,0,7.8,7.2),
  324:q=>oval(q,0,0,4.5,6.4),325:q=>Math.min(oval(q,0,0,11,4),bar(q,[0,-1],[0,-9],3.4)),
  327:q=>ink.foundryWedge.distance(q),
};

function balanceBeam(p,props,at){
  const ranges={300:[...bench.tips,6],305:[387,624,7],312:[288,690,8],328:[291,584,8]};
  const range=ranges[props[0].kind];
  if(!range)return Math.min(bar(at,[377,297],[526,324],8),bar(at,[526,324],[649,403],6),bar(at,[526,324],[363,402],6));
  const [l,r,w]=range, slope=Math.tan(p.angle);
  return bar(at,[l,p.y+(l-p.x)*slope],[r,p.y+(r-p.x)*slope],w);
}
function liftRope(p,props,at){
  const cageProp=props[4];
  return line(at,[xy(p),[469,300],[654,265],[661,268],[cageProp.x,cageProp.y-29]],2);
}
function outerRope(p,_,at,state){
  return line(at,[xy(p),[540,345],[577,350],[580,356+state.targetX*.31]],2);
}
function crank(p,_,at){
  return Math.min(oval(local(p,...at),0,0,10,10),ink.wheelSpool.distance([at[0]-485,at[1]-344]));
}
function ingot(p,_,at){return ink.foundryPig.distance(local(p,...at,p.angle));}
function counterweight(p,props,at){
  if(props[0].kind===314)return bar(at,[p.x,265],[p.x,p.y],2);
  return ingot(p,props,at);
}
function receipt(p,props,at,state){
  const kind=props[0].kind;
  if(kind===300)return drawerDistance(p,props[3],...at);
  const showing=p.interactive || p.state===2 || (kind===328 && p.id===5) || (kind===305 && state.feederDepth>.5);
  return showing?slip(local(p,...at)):Infinity;
}
function sling(p,props,at,state){
  const attached=[null,props[3],props[4]][Math.round(state.targetX)];
  const loop=line(local(p,...at),[[-8,-6],[-5,6],[7,5],[8,-6]],2.3);
  if(!attached)return loop;
  return Math.min(loop,line(at,[[504,289],[504,309],[attached.x-15,attached.y-11]],2),
    bar(at,[504,310],[attached.x+15,attached.y-11],2.1));
}
const mechanism={
  300:pan,
  304:receipt,330:receipt,326:(p,_,at)=>trolley(local(p,...at,p.angle)),
  331:(p,_,at)=>line(local(p,...at),[[-10,18],[-8,3],[-1,-3],[8,2],[10,17]],2.7),
  332:(p,_,at)=>bar(at,[584,p.y-125*Math.tan(p.angle)],[709,p.y],7),
  333:(p,_,at)=>oval(local(p,...at),0,0,21,21),
  305:ingot,306:ingot,308:(p,_,at)=>ink.castingGlass.distance([at[0]-p.x,at[1]-374]),309:balanceBeam,
  313:ingot,314:liftRope,315:outerRope,316:(p,_,at)=>line(at,[[485,356],[470,373],xy(p)],2.5),
  317:crank,319:(p,_,at)=>ink.boxOfficeGlass.distance(local(p,...at,-.19)),
  320:(p,_,at)=>line(at,[[477,273],[477,p.y],[495,p.y]],4),323:sling,328:counterweight,
  329:(p,_,at,state)=>line(at,[xy(p),[621,267],[662,264],[664,274+state.gate*81]],2.2),
};
export function greedDistance(p,props,x,y,state){
  return mechanism[p.kind]?.(p,props,[x,y],state)??small[p.kind]?.(local(p,x,y))??Infinity;
}
