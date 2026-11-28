import { grain, lampGlow, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ballast } from "../../../scenery/fittings/pulley.js";
import { basinShell, water } from "../../../scenery/fittings/flume.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { ironWheel, notch, rope, timber } from "../../../scenery/kit/workshop.js";

const PIT = new Path2D("M434 412 437 369 445 360 521 358 529 364 529 465 521 472 438 471Z");
const BENCH = new Path2D("M-37-24 -33-48 -26-52 -14-50 -1-47 12-50 27-51 35-47 36-23 31-17 -33-17Z");
const SEAT = new Path2D("M-41-20 -35-25 30-26 40-23 42-17 34-15 -33-13 -42-15Z");
const CORK = new Path2D("M-13-8 9-9 15-5 15 4 10 8 -11 9 -16 4 -16-4Z");
const PAPER = new Path2D("M-20-11 -12-13 0-10 17-11 22-8 19 11 2 9 -10 12 -21 8Z");

function benchWood(ctx,state,bench,texture) {
  const edge=rubbedEdge(state,bench);
  timber(ctx,[-29,-16],[-29,-3],5,texture);
  timber(ctx,[30,-16],[31,-3],5,texture);
  path(ctx,BENCH,linear(ctx,[-36,-50],[24,-13],[[0,"#a17350"],[.38,"#76543d"],[1,"#463228"]]),edge);
  grain(ctx,BENCH,texture);
  stroke(ctx,[[-30,-29],[-27,-44],[-16,-44],[-2,-40],[14,-43],[27,-44],[30,-30]],"#b88d64",1.4);
  path(ctx,SEAT,"#68503a",edge);
  grain(ctx,SEAT,texture);
  stroke(ctx,[[-34,-19],[-15,-18],[30,-21]],"#b39970",1.5);
  for (const x of [-29,30]) {
    oval(ctx,x,-2,4.2,4.2,"#302722");
    rivet(ctx,x,-2,2.3);
  }
  stroke(ctx,[[-3,-16],[1,-7],[4,-14]],"#d5c19b",1.8);
}

function floatRig(ctx,state,cork,pin,texture) {
  if (cork.state===2) rope(ctx,[[cork.x,cork.y],[pin.x,pin.y]],1.7);
  placement(ctx,cork,() => {
    timber(ctx,[0,32],[0,0],3.9,texture);
    oval(ctx,0,0,5.1,5.1,rubbedEdge(state,cork));
    oval(ctx,0,0,2.6,2.6,"#42372b");
    ctx.translate(0,35);
    path(ctx,CORK,"#a48355","#d3b888");
    grain(ctx,CORK,texture);
    stroke(ctx,[[-7,-7],[-8,7]],"#655039",2);
    stroke(ctx,[[8,-7],[7,7]],"#655039",2);
  });
}

function bridge(ctx,fulcrum,texture) {
  const { x,y,angle }=fulcrum;
  timber(ctx,[x-19,422],[x-2,y+3],10,texture);
  timber(ctx,[x+20,421],[x+3,y+4],10,texture);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  timber(ctx,[-61,0],[64,0],10,texture);
  stroke(ctx,[[-57,-5],[-13,-6],[62,-6]],"#b69b73",1.5);
  rivet(ctx,0,0,4.1);
  ctx.restore();
}

function railMark(ctx,state,pin) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(269,379,455,29);
  ctx.clip();
  ctx.fillStyle="rgba(47,36,28,.58)";
  ctx.fillRect(state.shadowX-3,379,6,22);
  stroke(ctx,[[state.shadowX-5,382],[state.shadowX,396],[state.shadowX+6,382]],"#64513d",2.4);
  ctx.restore();
  notch(ctx,pin.x-7,397);
  stroke(ctx,[[pin.x,pin.y-9],[pin.x,pin.y+12]],"#b7a48a",3.3);
  rivet(ctx,pin.x,pin.y,3.3);
  if (pin.state===2) lampGlow(ctx,pin.x,pin.y,13,.25);
}

function rowLamp(ctx,state,bench,texture) {
  // At y366 the tip of the bench's V projects onto the rail at y397.
  // The native stop takes its reading at the same projection factor of 1.6.
  const wickY=366-31/.6;
  const lamp={x:309,y:wickY+15,id:-4,visible:true};
  timber(ctx,[lamp.x-10,374],[lamp.x-10,lamp.y+10],5.2,texture);
  timber(ctx,[lamp.x-23,lamp.y+11],[lamp.x+15,lamp.y+11],4.8,texture);
  placement(ctx,lamp,()=>theatreLamp(ctx,state,lamp,texture));
  ctx.save();
  ctx.beginPath();ctx.rect(270,374,456,23);ctx.clip();
  const half=5.5;
  ctx.beginPath();ctx.moveTo(bench.x-half,366);ctx.lineTo(bench.x+half,366);
  ctx.lineTo(state.shadowX+half*1.6,397);ctx.lineTo(state.shadowX-half*1.6,397);ctx.closePath();
  ctx.fillStyle="rgba(35,23,17,.39)";ctx.fill();ctx.restore();
}

function rigging(ctx,weight,eyes,fulcrum,texture) {
  const inner=eyes[1];
  timber(ctx,[599,319],[600,367],7,texture);
  timber(ctx,[514,278],[626,331],6.3,texture);
  rivet(ctx,599,318,3.6);
  for (const eye of eyes) {
    rope(ctx,[[eye.x,eye.y-14],[eye.x,eye.y]],1.7);
    rivet(ctx,eye.x,eye.y,3.1);
  }
  const x=fulcrum.x+52*Math.cos(fulcrum.angle),y=fulcrum.y+52*Math.sin(fulcrum.angle);
  rope(ctx,[[626,331],[626,280],[x,277],[x,y]],2.1);
  ironWheel(ctx,632,282,-fulcrum.angle*8);
  ironWheel(ctx,x-6,281,fulcrum.angle*8);
  if (weight.state===1) notch(ctx,inner.x-7,inner.y+3);
}

function archive(ctx,state,roll,texture) {
  ctx.save();
  ctx.translate(roll.x,roll.y);
  if (roll.interactive) lampGlow(ctx,0,-2,31,.26);
  ctx.scale(1,roll.state===2 ? 1 : .27);
  path(ctx,PAPER,"#bead8b",rubbedEdge(state,roll));
  grain(ctx,PAPER,texture);
  for(let i=0;i<4;i++) {
    const y=-5+i*3;
    stroke(ctx,[[-15,y],[-12,y+1],[-9,y-1],[-8,y+1],[-3,y],[1,y-1],[2,y+1],[11-i,y]],"#796652",.8);
  }
  ctx.restore();
}

export function rowStation(ctx,state,texture) {
  const [bench,pin,weight,fulcrum,cork,feed,roll,outer,inner]=state.props;
  if (!inner) return;
  basinShell(ctx,PIT,texture,[433,530,358,472]);
  if (state.water>0) water(ctx,PIT,[433,530],471-108*state.water,state.basins?.[0],state);
  timber(ctx,[285,374],[546,374],7,texture);
  timber(ctx,[677,371],[744,371],7,texture);
  timber(ctx,[289,393],[542,393],19,texture);
  bridge(ctx,fulcrum,texture);
  rigging(ctx,weight,[outer,inner],fulcrum,texture);
  railMark(ctx,state,pin);
  rowLamp(ctx,state,bench,texture);
  timber(ctx,[feed.x,345],[feed.x,419],5,texture);
  rivet(ctx,feed.x,feed.y,4.5);
  stroke(ctx,[[feed.x,feed.y],[feed.x-13,feed.y-4]],rubbedEdge(state,feed),3);
  stroke(ctx,[[feed.x+4,366],[415,366],[425,376],[439,376]],"#8b7961",5);
  if (state.flow>.02) stroke(ctx,[[439,375],[441,386],[443,Math.max(385,471-108*state.water)]],"#aab09a",1+state.flow*2);
  floatRig(ctx,state,cork,pin,texture);
  placement(ctx,weight,() => ballast(ctx,state,weight,texture));
  placement(ctx,bench,() => benchWood(ctx,state,bench,texture));
  archive(ctx,state,roll,texture);
}
