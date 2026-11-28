import { pressLeaf } from "../signing/paint.js";
import { pressPlaten } from "./outlines.js";
import { grain, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { leaf, peg, witness } from "../../06-heresy/apparatus/archive.js";
import { bell, bench, iceSlab, tail } from "./dock.js";

const PLATEN=new Path2D(pressPlaten.svg);

function bed(ctx,s,t) {
  const top=302+s.gate*36;
  for(const x of [433,635])timber(ctx,[x,417],[x,265],11,t);
  timber(ctx,[422,261],[647,260],15,t);
  stroke(ctx,[[536,260],[536,top]],"#6e6051",12);
  ctx.save();ctx.translate(533,top);path(ctx,PLATEN,"#635d57","#b0aaa0");grain(ctx,PLATEN,t);ctx.restore();
  for(let i=0;i<3;i++){
    const x=430+i*75;
    const ink=(Math.round(s.shadowX)&(1<<i))!==0;
    stroke(ctx,[[x-23,363],[x+23,362]],ink?"#272831":"#ac9d80",5);
    for(let j=0;j<6;j++)stroke(ctx,[[x-21+j*7,362],[x-19+j*7,359]],ink?"#45444a":"#887e6b",1.6);
  }
}

function gutter(ctx,s,gate,brake) {
  ctx.fillStyle="rgba(133,160,163,.57)";ctx.fillRect(680,405-31*s.water,29,31*s.water);
  stroke(ctx,[[676,368],[677,405],[714,405],[715,368]],"#ac9b83",2.6);
  const fy=403-31*s.water;
  oval(ctx,690,fy,7.8,2.6,"#b7aa8d");
  rope(ctx,[[690,fy],[689,296],[brake.x,brake.y]],1.4);
  rivet(ctx,gate.x,gate.y,4.6);
}

function pressStock(ctx,s,t,a,b,sheet) {
  const signed=s.drama?.leaf?.issued;
  if(!signed)leaf(ctx,s,a,t,false);
  leaf(ctx,s,b,t,false);
  if(s.targetX!==3 || !signed)leaf(ctx,s,sheet,t,s.targetX===3);
  pressLeaf(ctx,s,a,sheet);
}
export function ninthStroke(ctx,s,t) {
  const [roller,a,b,gear,gate,brake,latch,sheet,l,r,fall,ret,bronze]=s.props;
  if(!bronze)return;
  bench(ctx,267,725,418,t);iceSlab(ctx,[415,360,230,12],t);
  timber(ctx,[261,282],[322,282],4.4,t);
  for (const [p,x] of [[a,279],[b,307]]) {
    if(p.state===0)rope(ctx,[[x,283],[p.x,p.y-16]],1.1);
  }
  bed(ctx,s,t);gutter(ctx,s,gate,brake);
  [l,r,fall,ret].forEach(p=>peg(ctx,p));
  pressStock(ctx,s,t,a,b,sheet);
  if(s.targetX===1) {
    stroke(ctx,[[sheet.x-10,sheet.y-7],[sheet.x+4,sheet.y+1],[sheet.x+10,sheet.y-2]],"#76685e",2.6);
    stroke(ctx,[[sheet.x-11,sheet.y-3],[sheet.x+6,sheet.y+4]],"#958378",1.4);
  }
  ironWheel(ctx,gear.x,gear.y,s.gate*5);tail(ctx,s,gear);
  rope(ctx,[[bronze.x,bronze.y-22],[391,212],[533,212],[536,260]],1.7);
  bell(ctx,bronze,t);
  placement(ctx,roller,()=>{
    stroke(ctx,[[-15,-1],[16,-2]],"#29292c",9);stroke(ctx,[[-15,-2],[14,-3]],"#6c665f",1.4);
    stroke(ctx,[[15,-1],[20,0],[22,6]],"#b5a58b",2);
  });
  stroke(ctx,[[brake.x-7,brake.y-5],[brake.x+8,brake.y+3]],"#a98862",5.8);
  rivet(ctx,latch.x,latch.y,5.3);witness(ctx,sheet);
}
