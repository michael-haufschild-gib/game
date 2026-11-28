import { bar, box, line, local, oval, point, xy } from "../../../scenery/kit/contact-surfaces.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { cutHem } from "./linen-mesh.js";
import { breadDistance } from "../breadrace/surfaces.js";
import { windowDistance } from "../grease-window/stock.js";
import { oilskinDistance,skimmerDistance } from "../mouths/catch.js";
import * as ink from "./outlines.js";

const paper=q=>ink.kitchenParchment.distance(q);
const fixed={
  4:lampDistance,201:q=>ink.supperRight.distance([q[0],q[1]+8]),
  202:ink.dishDistance,203:paper,204:q=>Math.min(ink.breadlineWire.distance(q),line(q,[[-21,-6],[0,-27],[20,-6]],1.4)),
  205:q=>ink.breadlineBurlap.distance(q),206:q=>ink.breadlineBurlap.distance(q),207:q=>ink.breadlineBurlap.distance(q),
  212:q=>line(q,[[-19,-14],[-19,-2],[-1,-2],[2,8]],6),214:ink.dishDistance,
  217:lampDistance,219:skimmerDistance,
  226:paper,228:q=>ink.portionLeaf.distance(q),231:paper,232:paper,
};

function jaw(p,where) {
  const head=local(point(p.x,280),...where,-.1+.08*(p.id-1));
  const lower=local(point(p.x-6,288),...where,-p.angle);
  return Math.min(ink.mouthsHead.distance(head),ink.mouthsJaw.distance(lower),bar(where,[p.x+8,291],xy(p),1.7));
}
function press(where,state){
  const skew=state.feederDepth*25;
  const y=299+state.gate*32;
  return bar(where,[404,y-skew],[585,y+skew],12);
}
function ladle(p,props,where,q) {
  const rotated=local(p,...where,p.angle);
  return Math.min(oval(rotated,0,0,15.5,5.2),line(rotated,[[-10,-1],[-21,-8],[-32,-7]],3.8),
    bar(where,xy(props[2]),[p.x,p.y-10],10),oval(q,0,0,8,2));
}
function hingePacket(p,where){
  const end=487+82*Math.cos(p.angle);
  return box(where,Math.min(end,487),314,Math.max(end,487),354);
}
function scaled(q,shape,width,height){
  return polygonDistance(...q,shape.points.map(([x,y])=>[x*width,y*height]));
}
function cloth(p,_,at,q){
  return Math.min(ink.supperCatch.distance(q),bar(at,[p.x-48,303],[p.x-54,239],1.8),
    bar(at,[p.x+50,309],[p.x+55,236],1.6));
}
const fittings={
  17:(p,props,at)=>props[0].kind===210 && p.id===5?bar(at,xy(p),xy(props[2]),9):Infinity,
  20:(p,props,at,q)=>props[0].kind===219?box(q,-16,-10,16,0):Infinity,
  200:cloth,208:(p,_,at)=>bar(at,[p.x,343],[p.x,405],3),209:(p,_,at,q)=>p.id===9?paper(q):Infinity,
  210:(p,props,at,q)=>Math.min(ink.dishDistance(q),bar(at,[props[5].x-4,props[5].y],[p.x,p.y-7],1.2)),
  211:ladle,
  223:(p,_,at,q)=>oilskinDistance(p,q),
  224:(p,_,at)=>ink.tableTrencher.distance(local(p,...at,p.angle)),
  225:(p,_,at)=>bar(at,[269,337-226*Math.tan(p.angle)],[712,337+217*Math.tan(p.angle)],13),
  227:(p,_,at)=>hingePacket(p,at),229:(p,_,at,q)=>scaled(q,ink.portionTin,p.id===3?1.18:.91,1),
};
function otherKitchenDistance(p,props,x,y,state){
  if(state.scene===15 && p.id<14)return breadDistance(p,x,y,state);
  if(p.kind===201 && state.feastLinen){
    return Math.min(polygonDistance(x,y,cutHem(state.feastLinen,1)),oval([x,y],p.x,p.y,4.8,4.8));
  }
  if(p.kind===230)return press([x,y],state);
  if(p.kind>=220 && p.kind<=222)return jaw(p,[x,y]);
  const q=local(p,x,y);
  return fixed[p.kind]?.(q)??fittings[p.kind]?.(p,props,[x,y],q)??Infinity;
}
export function gluttonyDistance(p,props,x,y,state){
  if(state.scene===17 && p.id<9)return windowDistance(p,x,y)??Infinity;
  return otherKitchenDistance(p,props,x,y,state);
}
