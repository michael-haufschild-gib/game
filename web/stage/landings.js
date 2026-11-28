import { engraving,stroke } from "../rigging/material.js";
import { timber } from "../rigging/workshop.js";

const stock=new WeakMap();
function cleats(ctx,a,b) {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  for(let u=6;u<length-3;u+=9) {
    const x=a[0]+dx*u/length,y=a[1]+dy*u/length;
    stroke(ctx,[[x-1,y+1],[x+3,y-.5]],"#c1a785",1.5);
  }
}
export function walkBoards(ctx,room) {
  const points=room.ride?.points;
  if(!points)return;
  if(!stock.has(ctx))stock.set(ctx,engraving(ctx));
  const joints=room.scene===2?[0,2,4,6,8]:[0,4];
  for(const i of joints) {
    const a=points[i],b=points[i+1];
    timber(ctx,[a[0],a[1]+2.5],[b[0],b[1]+2.5],5,stock.get(ctx));
    cleats(ctx,a,b);
  }
}
