import { oval,stroke } from "../../../scenery/kit/material.js";
import { dish } from "../apparatus/kitchen.js";
import { basinLine } from "../../../effects/water/vessel.js";
import { cupLine,pinchTip } from "./sample-geometry.js";
import { husk } from "./channel.js";
import { border,leafEdge } from "./outlines.js";

function leaf(ctx){
  border(ctx,leafEdge);
  ctx.fillStyle="#af9870";ctx.fill();
  stroke(ctx,[[-30,-1],[-21,1],[-12,-4]],"#755d40",.85);
}
function salt(ctx,x,y,size,colour){
  ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x-.3,y-size*1.35);ctx.lineTo(x+size,y-.5);
  ctx.lineTo(x+.2,y+size*.75);ctx.closePath();ctx.fillStyle=colour;ctx.fill();
}
function dryPinch(ctx,kind){
  if(kind===2){husk(ctx,-24,-1,-.24,.94);husk(ctx,-17,-3,.22,.86);return;}
  for(let k=0;k<10;k++){
    const x=-26+(k*5%12),y=-3+(k*7%5);
    if(kind===3)salt(ctx,x,y,1.2,"#dfd9bc");
    else oval(ctx,x,y,1.8,1.15,k%2?"#dfcfa9":"#bdab86");
  }
}
function wetPinch(ctx,r){
  const y=pinchTip(0,r.sampleDepth)-1.6,soak=r.wetMark;
  if(r.sample===2){
    husk(ctx,3,y-.5,-.14,.95);husk(ctx,9,y+.2,.27,.82);
    stroke(ctx,[[.6,y+1],[4,y+1.5],[7,y+.5]],`rgba(86,67,38,${soak*.85})`,1.5);
    return;
  }
  if(r.sample===1){
    for(let k=0;k<6;k++){
      const x=1+(k*5%10),dy=k%3;
      oval(ctx,x,y+dy,1.8+3.1*soak,1.1+soak,`rgba(211,191,151,${.77-.41*soak})`);
    }
    return;
  }
  for(let k=0;k<7;k++){
    const x=1+k*1.5,dy=k%2;
    salt(ctx,x,y+dy,1.78-.93*soak,`rgba(224,225,204,${.97-.73*soak})`);
  }
  stroke(ctx,[[0,y+1.6],[6,y+2.2],[12,y+1.2]],`rgba(203,207,183,${.43*soak})`,1);
}
function pane(ctx,r,basin){
  ctx.beginPath();ctx.moveTo(-9,-6);ctx.lineTo(21,-5);ctx.lineTo(16,11);ctx.quadraticCurveTo(6,16,-7,15);
  ctx.closePath();ctx.fillStyle="#403a30";ctx.fill();ctx.strokeStyle="#ba9666";ctx.lineWidth=1.8;ctx.stroke();
  ctx.save();ctx.clip();
  const lines=basinLine(-23,23,cupLine(0),basin,.65);
  ctx.beginPath();for(const [x,y] of lines)ctx.lineTo(x,y);
  ctx.lineTo(23,17);ctx.lineTo(-23,17);ctx.closePath();ctx.fillStyle="#697c70";ctx.fill();
  if(r?.sample)wetPinch(ctx,r);
  stroke(ctx,lines,"#c3c5a9",.9);
  stroke(ctx,[[-7,-4],[-4,-3],[-5,7]],"rgba(228,201,157,.32)",.85);ctx.restore();
}
export function sampleCup(ctx,state,cup,texture){
  for(const [x,y] of [[450,400],[484,387],[518,400]])
    stroke(ctx,[[x-17,y-2],[x-13,y+1],[x+14,y+1],[x+17,y-2]],"#876f52",2);
  dish(ctx,state,cup,texture,.7);
  ctx.save();ctx.translate(cup.x,cup.y);
  pane(ctx,state.breadrace,state.basins?.find(b=>b?.label===cup.id));
  leaf(ctx);
  if(state.breadrace?.sample)dryPinch(ctx,state.breadrace.sample);
  ctx.restore();
}
