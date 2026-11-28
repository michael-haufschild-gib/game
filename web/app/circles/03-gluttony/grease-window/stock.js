import { bar,cutout,local,oval,xy } from "../../../scenery/kit/contact-surfaces.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import { windowGlass } from "../apparatus/outlines.js";

// Coordinates of the original tear on the uncut leaf. The two brass studs
// are 49 units apart. Both fragments keep their own piece of the same tear.
const split=[[0,-23],[2,-17],[-2,-12],[3,-8],[0,-3],[6,1],[2,5],[4,11],[-2,15],[1,20],[-1,23]];
const home=[[-18,-22],[-9,-23],...split,[-24,22],[-44,19],[-46,11],[-44,-13],[-39,-22]];
const meal=[...split.slice().reverse(),[20,-23],[38,-21],[44,-15],[45,0],[43,17],[38,22],[19,21]];
const wrap=[[-21,-19],[6,-21],[19,-18],[24,-11],[23,4],[20,18],[2,20],[-15,18],[-20,12],[-20,2]];
const shape=points=>cutout("M"+points.map(([x,y])=>x+" "+y).join("L")+"Z");
export const offsets=[-24.5,0,24.5];
export const sheets=[home,wrap,meal].map((points,id)=>shape(points.map(([x,y])=>[x-offsets[id],y])));
export const pegs=[[280,306],[348,300],[413,308]];
export const atPeg=p=>p.state===0 && p.x===pegs[p.id][0] && p.y===pegs[p.id][1];
export function aperture(left,right){
  return {x:left.x-23,y:left.y-24,w:right.x-left.x+46,h:48};
}
export function windowDistance(p,x,y){
  const q=local(p,x,y);
  if(p.kind===215){
    const edge=sheets[p.id].distance(q);
    return atPeg(p)?Math.min(edge,bar([x,y],[p.x,239],[p.x,p.y-20],1.4)):edge;
  }
  if(p.kind===216)return Math.min(windowGlass.distance(local(p,x,y,p.angle)),bar([x,y],[612,383],xy(p),4));
  if(p.kind===217)return lampDistance([-q[0],q[1]]);
  if(p.kind===218)return p.id===5?Math.min(oval(q,0,1,11,4),bar(q,[-6,1],[7,-3],3)):oval(q,0,0,5,5);
  if(p.id===8 && p.kind===4)return lampDistance(q);
  return undefined;
}
