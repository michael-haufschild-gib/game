import { puntOutline } from "./outlines.js";
import { grain, oval, path, stroke } from "../../../scenery/kit/material.js";

const BOAT=new Path2D(puntOutline.svg);
const WICKER=new Path2D("M-15-12 Q-10-15 13-14 L17-10 11 1 -11 1Z");
const BIT=new Path2D("M-17-13 Q-8-17 8-15 L14-10 10-3 -9-2 -17-5Z");

export function twigs(ctx,x,y,texture) {
  ctx.save();ctx.translate(x,y);
  path(ctx,WICKER,"#836b4c","#bea47c");grain(ctx,WICKER,texture);
  for(let i=0;i<9;i++){
    const dx=(i-4)*2.55,dy=-26-(i*13)%19;
    stroke(ctx,[[dx*.6,-10],[dx*.8,-18],[dx*1.7-3,dy]],"#ac985e",1.1);
    oval(ctx,dx*1.7-3,dy,1.5,2.8,i%2?"#888e62":"#a9a779");
  }
  for(const sy of [-9,-6,-3])stroke(ctx,[[-12,sy],[-1,sy+1],[13,sy-1]],"#b99b6c",.85);
  ctx.restore();
}
export function longHem(ctx,x,y,texture) {
  ctx.save();ctx.translate(x,y);
  path(ctx,BIT,"#a09582","#cab99b");grain(ctx,BIT,texture);
  ctx.fillStyle="#9b8c76";ctx.fillRect(7,-10,5,20);
  for(const dx of [7,9,11])stroke(ctx,[[dx,6],[dx,12+(dx%3)]],"#b8ac90",.85);
  for(const sy of [-11,-8,-5])stroke(ctx,[[-13,sy],[0,sy-1],[9,sy-2]],"#675d53",.85);
  ctx.restore();
}
export function punt(ctx,x,y,who,texture) {
  ctx.save();ctx.translate(x,y);
  path(ctx,BOAT,"#685342","#b39d79");grain(ctx,BOAT,texture);
  stroke(ctx,[[-31,-3],[-12,2],[8,3],[29,-1]],"#a88966",1.3);
  stroke(ctx,[[-20,4],[0,6],[17,3]],"#423c33",1.2);
  if(who===1)twigs(ctx,-12,-5,texture);else longHem(ctx,-11,-6,texture);
  ctx.restore();
}
