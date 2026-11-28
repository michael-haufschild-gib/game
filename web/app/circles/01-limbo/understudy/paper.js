import { grain,linear,oval,stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { face } from "./timber.js";

function cutLine(ctx,x,y,portion){
  const route=[[0,0],[32,0],[32,21],[0,21],[0,0]];
  const out=[[x,y]];let left=Math.max(0,portion)*106;
  for(let i=1;i<route.length&&left>0;i++){
    const [a,b]=route[i-1],[c,d]=route[i],span=Math.hypot(c-a,d-b);
    const p=Math.min(1,left/span);out.push([x+a+(c-a)*p,y+b+(d-b)*p]);left-=span;
  }
  if(out.length>1)stroke(ctx,out,"#604839",1.6);
  const pt=out.at(-1);
  stroke(ctx,[[pt[0]+5,pt[1]-18],[pt[0]+1,pt[1]-3],pt],"#43392c",2.2);
}
function map(ctx,x,y,portion,ink,inside){
  ctx.save();ctx.translate(x,y);
  const d=new Path2D("M-3-3 17-4 41-3 78-5 81 32 66 36 39 33 20 36-4 33Z");
  ctx.fillStyle=linear(ctx,[0,0],[21,42],[[0,"#dbc79e"],[1,"#9f8665"]]);
  ctx.fill(d);grain(ctx,d,ink);
  for(const i of [0,1,2]){
    const a=2+i*12;
    stroke(ctx,[[a,3],[a+9,3],[a+9,10],[a,10],[a,3]],"#8b7962",.8);
    stroke(ctx,[[a,18],[a+9,18],[a+9,26],[a,26],[a,18]],"#8b7962",.8);
  }
  stroke(ctx,[[38,-2],[38,32]],"#725945",1.1);
  cutLine(ctx,39,4,portion);
  if(inside)stroke(ctx,[[46,22],[49,16],[53,20],[58,11],[62,15]],"#886548",1);
  ctx.restore();
}
export function workingPlan(ctx,r,ink){
  const s=r.understudy;
  timber(ctx,[849,381],[951,381],4.8,ink);
  map(ctx,856,337,s.trueFoot?.15:.13*s.rise,ink,false);
  stroke(ctx,[[913,355],[948,367],[946,423]],"#6e5840",1.3);
}
function musician(ctx,x,y,reed,ink){
  ctx.save();ctx.translate(x,y);ctx.rotate(reed?-.05:.08);
  face(ctx,"M-4-10-3-13 1-14 4-11 3-8 6-3 3 1-6 0-4-7Z","#baa880","#574a39",ink);
  if(reed)stroke(ctx,[[-1,-7],[6,-10],[9,-17]],"#77573d",1.5);
  else{
    oval(ctx,4,-6,3.2,2.1,"#8a684a");stroke(ctx,[[3,-8],[9,-13]],"#674c36",1.1);
    stroke(ctx,[[-4,-5],[8,-12]],"#806950",.85);
  }
  ctx.restore();
}
export function reinstated(ctx,r,ink){
  const s=r.understudy,portion=s.trueFoot?.15+.85*s.bench:0;
  timber(ctx,[747,346],[845,346],4.5,ink);
  map(ctx,754,305,portion,ink,s.traced);
  if(!s.traced)return;
  timber(ctx,[817,395],[874,395],5.6,ink);timber(ctx,[830,398],[829,412],3.7,ink);
  stroke(ctx,[[828,402],[831,411],[843,411],[848,398]],"#9f8c71",2);
  const decision=r.drama?.choices?.[2];
  if(Number.isInteger(decision))musician(ctx,835,393,decision===0,ink);
}
