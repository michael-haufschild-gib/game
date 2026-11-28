import { engraving,lampGlow,oval,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope,timber } from "../../../scenery/kit/workshop.js";
import { wick } from "../../../engine/wicks.js";
import { childHeels,face,upperSeat,vault } from "./timber.js";
import { reinstated,workingPlan } from "./paper.js";
const stock=new WeakMap();
function lantern(ctx,ink){
  const x=850,y=439;
  lampGlow(ctx,x,y,45,.49);wick(ctx,x,y,85,.81);
  face(ctx,"M845 432 850 429 855 432 854 440 851 444 846 442Z","#93714c","#bda07b",ink);
  oval(ctx,x,y-1,2.1,3.2,"#ffda8c");
  stroke(ctx,[[845,432],[849,435],[854,432]],"#483a2e",.95);
}
function tread(ctx,r,ink){
  const s=r.understudy,open=s.prior?1:s.rise;
  const y=487-open*45;
  timber(ctx,[991,424],[990,489],4,ink);timber(ctx,[1003,423],[1003,486],4,ink);
  for(let i=0;i<4;i++)timber(ctx,[989,y-i*8],[1005,y-i*8],5.6,ink);
  if(s.prior&&!s.trueFoot){
    face(ctx,"M984 446 996 438 1005 438 1000 446Z","#987956","#ccb286",ink);
  }
  const a=[935,451],pulley=[950,437];
  rope(ctx,[a,[941,451+(1-open)*4],pulley,[979,436],[993,435],[996,y-30]],1.4);
  for(const [x,py] of [pulley,[993,435]])ironWheel(ctx,x,py,s.rise*2);
}
function measuringLine(ctx,r){
  const s=r.understudy;
  const points=[[846,442],...s.bends,s.eye];
  if(s.tied&&s.paid<5)points.splice(points.length-1,0,[(points.at(-2)[0]+934)*.5,456]);
  rope(ctx,points,2.2);
  for(const [x,y] of s.bends)oval(ctx,x,y,1.5,.7,"#c7b797");
  ctx.save();ctx.translate(...s.eye);ctx.rotate(s.tied?-.8:-.23);
  for(const [w,color] of [[3.1,"#423024"],[1.55,"#d2b78a"]]){
    ctx.beginPath();ctx.ellipse(0,0,7,3.7,0,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  }
  ctx.restore();
  stroke(ctx,[[932,452],[935,443],[938,443]],"#ccb695",3.2);
}
function cutaway(ctx,r,ink){
  if(r.scene===4)ctx.translate(-960,0);
  vault(ctx,ink);upperSeat(ctx,ink);childHeels(ctx,r,ink);
  lantern(ctx,ink);workingPlan(ctx,r,ink);
  tread(ctx,r,ink);measuringLine(ctx,r);
}
export function paintUndercroft(ctx,r){
  if(!r.started||!r.understudy)return;
  if(!stock.has(ctx))stock.set(ctx,engraving(ctx));
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
  const ink=stock.get(ctx);
  if(r.scene===6)reinstated(ctx,r,ink);
  else cutaway(ctx,r,ink);
  ctx.restore();
}
