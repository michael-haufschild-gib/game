import { grain, lampGlow, linear, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { ballast } from "../../../scenery/fittings/pulley.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { silk, tail } from "./windshop.js";
import { ecruFace, pinkFace } from "./cloth-layout.js";

const LEFT=["rgba(134,64,68,.64)","rgba(185,106,99,.73)","#ddad92"];
const RIGHT=["rgba(139,125,115,.58)","rgba(204,178,149,.70)","#ead0aa"];
const SILHOUETTE=new Path2D("M-17 22 -13 9 -6 5 -8-2 -12-8 -8-20 -2-23 5-21 11-16 10-11 14-8 9-7 8-3 4-2 5 4 15 10 19 22Z");
const COPYIST=new Path2D("M-15 19 -12 6 -6 1 -8-4 -7-11 -4-15 2-14 6-10 7-5 13-2 11 1 6 1 4 5 9 9 12 12 18 11 19 13 10 16 5 13 3 20Z");

function portrait(ctx,x,y,face,tilt) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(face,1.4);
  ctx.rotate(tilt);
  path(ctx,SILHOUETTE,"rgba(66,43,46,.55)","rgba(214,178,145,.75)");
  stroke(ctx,[[-8,-13],[-5,-16],[1,-18],[4,-16]],"rgba(218,181,148,.6)",1.1);
  ctx.restore();
}

function witnessScreen(ctx,state,pin,texture) {
  const x=pin.x;
  const panel=new Path2D();
  panel.roundRect(x-43,273,104,100,7);
  path(ctx,panel,linear(ctx,[x-42,273],[x+64,373],[[0,"#96836c"],[.49,"#b09d83"],[1,"#7b6b59"]]),"#bea17e");
  grain(ctx,panel,texture);
  ctx.save();
  ctx.clip(panel);
  ctx.translate(state.shadowX,319);
  path(ctx,COPYIST,"#58473e");
  ctx.restore();
  stroke(ctx,[[x-18,339],[x-18,299],[x-8,292],[x+13,293],[x+22,300],[x+22,339]],"#755d49",1.3);
  const occlusion=Math.max(0,Math.min(.67,(67-state.feederDepth)/45));
  ctx.fillStyle=`rgba(108,61,62,${occlusion})`;
  ctx.fillRect(x-32,280,74,86);
  rope(ctx,[[pin.x+29,283],[pin.x+30,312],[pin.x,pin.y]],1.3);
  rivet(ctx,pin.x,pin.y,3.3);
  if (pin.interactive) lampGlow(ctx,pin.x,pin.y,19,.31);
}

export function lovers(ctx,state,texture) {
  const [first,second,batten,lamp,pin,left,right,top]=state.props;
  witnessScreen(ctx,state,pin,texture);
  timber(ctx,[413,235],[593,231],8,texture);
  rope(ctx,[[420,48],[423,234]],1.45);
  rope(ctx,[[585,45],[585,231]],1.45);
  silk(ctx,pinkFace(left),texture,LEFT);
  portrait(ctx,(left.x+435)/2-10,298,1,(left.x-461)*.006);
  silk(ctx,ecruFace(batten,right),texture,RIGHT);
  portrait(ctx,(right.x+545)/2+4,305,-1,(right.x-539)*.005);
  timber(ctx,[509,239],[batten.x,batten.y],5,texture);
  tail(ctx,state,batten);
  rivet(ctx,top.x,top.y,3);
  timber(ctx,[296,400],[505,399],5,texture);
  placement(ctx,lamp,()=>theatreLamp(ctx,state,lamp,texture));
  if(first.state===2 && second.state===2 && Math.abs(first.y-second.y)<.1 && Math.abs(second.x-first.x-28)<.1){
    rope(ctx,[[first.x,first.y-2],[(first.x+second.x)/2,first.y-7],[second.x,second.y-2]],1.2);
  }
  for(const w of [first,second]){
    placement(ctx,w,()=>{ctx.scale(.61,.61);ballast(ctx,state,w,texture);});
  }
}
