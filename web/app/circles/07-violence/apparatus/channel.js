import { plank, collar } from "./outlines.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { accessLanding, ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { flowLines, wake } from "../../05-wrath/apparatus/river.js";
import { counterline, handle, mortise, timeOf, upright } from "./iron.js";

const WATER=new Path2D("M298 397Q353 386 421 382L655 365 680 400Q595 412 558 411L310 427Z");
const PLANK=new Path2D(plank.svg);
const WET=new Path2D("M9-5 19-6 60-4 65-2 61 5 18 7 5 5 11 3 6 0Z");
const COLLAR=new Path2D(collar.svg);

function river(ctx,state,texture){
  path(ctx,WATER,linear(ctx,[328,384],[558,421],[[0,"#844e3c"],[.5,"#6f4638"],[1,"#493a33"]]),"#9e7560");
  grain(ctx,WATER,texture);
  ctx.save();ctx.clip(WATER);
  flowLines(ctx,[296,365,392,63],.9,timeOf(state),"rgba(218,155,120,.50)");
  ctx.restore();
}

function floodPlank(ctx,state,beam,sling,texture){
  placement(ctx,beam,()=>{
    ctx.rotate(beam.angle);
    path(ctx,PLANK,"#a28463","#c2a680");grain(ctx,PLANK,texture);
    path(ctx,WET,"#67503e","#77604b");
    for(let j=0;j<3;j++){
      const k=j*2.2;
      stroke(ctx,[[-58,-2+k],[-19,1+k],[13,-2+k],[56,-1+k]],j?"#9b7d5a":"#c0a381",.7);
    }
  });
  placement(ctx,sling,()=>{
    ctx.rotate(beam.angle);
    path(ctx,COLLAR,"#79674e",rubbedEdge(state,sling));grain(ctx,COLLAR,texture);
    rope(ctx,[[-8,2],[0,-10],[8,1]],1.45);
  });
}

export function channel(ctx,state,texture){
  const [sling,guy,haul,beam,near,far,landing]=state.props;
  river(ctx,state,texture);
  for(const x of [345,399]){
    timber(ctx,[x-12,418],[x+3,396],5.5,texture);
    timber(ctx,[x+3,396],[x+14,418],5.5,texture);
  }
  upright(ctx,297,true,272,texture);
  timber(ctx,[296,272],[646,265],7.5,texture);
  const head=[sling.x,sling.y-11];
  counterline(ctx,state,haul,[309,281],[sling.x,272]);
  ironWheel(ctx,sling.x,277,state.progress*20);
  rope(ctx,[[sling.x-4,279],head],1.8);
  for(const hook of [near,far]){
    timber(ctx,[hook.x,hook.y+2],[hook.x+2,413],6.5,texture);
    mortise(ctx,hook);
  }
  const aft=[beam.x+49*Math.cos(beam.angle),beam.y+49*Math.sin(beam.angle)];
  rope(ctx,[aft,[(aft[0]+guy.x)/2,(aft[1]+guy.y)/2+8],[guy.x,guy.y]],1.7);
  accessLanding(ctx,landing,texture);
  wake(ctx,beam.x+52,beam.y+6+45*Math.sin(beam.angle),state.feederDepth,timeOf(state));
  floodPlank(ctx,state,beam,sling,texture);
  handle(ctx,state,guy);rivet(ctx,haul.x,haul.y+4,1.6);
  oval(ctx,417,392,8,2,"rgba(117,86,64,.65)");
}
