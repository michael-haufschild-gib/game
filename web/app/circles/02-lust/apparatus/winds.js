import { drawPuppet } from "../../../cast/company/puppet.js";
import { windLovers } from "./two-hands.js";
import { flagFace, sailFace } from "./cloth-layout.js";
import { lampGlow, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { ballast } from "../../../scenery/fittings/pulley.js";
import { scarf, silk, streamer, tail } from "./windshop.js";

const RED=["#87524e","#b77b69","#d1a387"];
const PALE=["#988478","#cbb6a0","#e1c5a5"];
const NET=new Path2D("M301 237Q336 246 354 237L348 400Q339 410 319 397Z");

function hands(ctx,state,texture) {
  const {waiting,returning,lift}=windLovers(state),seat=returning.y+2;
  timber(ctx,[296,413],[334,413],7,texture);
  timber(ctx,[303,415],[306,422],6,texture);
  for(const x of [643,678]){
    rope(ctx,[[x,223],[x,seat]],1.4);
    ironWheel(ctx,x,221,4.9*lift);
  }
  rope(ctx,[[679,218],[690,213],[696,215],[696,265+123*lift]],1.3);
  timber(ctx,[690,266+123*lift],[699,276+123*lift],5,texture);
  timber(ctx,[641,seat],[682,seat],7,texture);
  drawPuppet(ctx,"lover",waiting);drawPuppet(ctx,"tenor",returning);
}

function net(ctx,texture) {
  path(ctx,NET,"rgba(103,78,65,.3)","#ba9a7b");
  ctx.save();ctx.clip(NET);
  for(let i=-12;i<14;i++){
    stroke(ctx,[[286+i*12,236],[422+i*12,405]],"#9e816b",.85);
    stroke(ctx,[[363+i*12,236],[222+i*12,405]],"#ae9076",.85);
  }
  ctx.restore();
  timber(ctx,[300,243],[321,423],4,texture);
  rope(ctx,[[338,399],[374,399],[410,398]],1.5);
  rope(ctx,[[339,400],[366,410],[391,407],[410,398]],1.1);
  for(const x of [352,364,376,388,400])stroke(ctx,[[x-3,399],[x+5,405],[x+8,399]],"#977d66",.8);
}

export function flags(ctx,state,texture) {
  const [vane,rag,knot,low,high]=state.props;
  hands(ctx,state,texture);
  net(ctx,texture);
  timber(ctx,[399,419],[601,419],5,texture);
  timber(ctx,[vane.x,417],[vane.x,215],5.6,texture);
  const t=state.reducedMotion ? 0 : state.time*3.8;
  streamer(ctx,low.x,low.y,44,t);
  streamer(ctx,high.x,high.y,-45,t+.8);
  silk(ctx,flagFace(vane),texture,RED);
  tail(ctx,state,vane);
  rope(ctx,[[632,368],[632,244],[644,241],[647,368]],1.25);
  ironWheel(ctx,639,247,t*.14);
  if (rag.interactive) lampGlow(ctx,rag.x,rag.y,17,.13);
  placement(ctx,rag,()=>{ctx.rotate(rag.angle);scarf(ctx,state,rag,texture);});
  if (knot.state===2) {
    rope(ctx,[[knot.x-8,knot.y],[knot.x,knot.y+6],[knot.x+6,knot.y-1],[knot.x,knot.y-5],[knot.x-3,knot.y+6]],3);
  }
}

function sailBody(ctx,x,hem,tilt,texture) {
  ctx.save();
  ctx.translate(x,392);
  ctx.rotate(tilt);
  timber(ctx,[0,0],[0,-122],5.5,texture);
  timber(ctx,[0,-108],[42,hem-394],5,texture);
  silk(ctx,sailFace(hem),texture,PALE);
  stroke(ctx,[[8,-91],[11,-70],[12,hem-396]],"#674e48",1.2);
  rivet(ctx,41,hem-393,2.5);
  ctx.restore();
}

export function cart(ctx,state,texture) {
  const [sail,copper,trolley,line,reef]=state.props;
  const x=trolley.x+24;
  timber(ctx,[308,412],[674,411],6,texture);
  notch(ctx,475,412);
  rope(ctx,[[314,405],[x-29,401]],1.35);
  sailBody(ctx,x,sail.y,state.shadowX*.52,texture);
  timber(ctx,[x-36,397],[x+37,397],9,texture);
  for(const dx of [-25,25]) ironWheel(ctx,x+dx,405,x/9);
  placement(ctx,copper,() => {ctx.scale(.58,.58);ballast(ctx,state,copper,texture);});
  rivet(ctx,reef.x,reef.y,2.9);
  tail(ctx,state,sail);
  rope(ctx,[[trolley.x,trolley.y],[x-38,378],[x-36,396]],1.6);
  stroke(ctx,[[trolley.x-4,trolley.y],[trolley.x+5,trolley.y]],rubbedEdge(state,trolley),3.3);
  streamer(ctx,505,338,34,state.reducedMotion ? 0 : state.time*3);
  rope(ctx,[[line.x,line.y],[line.x+15,344],[line.x+18,347],[line.x+12,365]],2);
  if(line.interactive) lampGlow(ctx,line.x,line.y,23,.3);
}
