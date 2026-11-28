import { purchaseLine,sumpGrip } from "./sump-purchase.js";
import { grain, linear, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { basinShell, water } from "../../../scenery/fittings/flume.js";
import { accessLanding, ironWheel, notch, rope, timber } from "../../../scenery/kit/workshop.js";

const FIRST = new Path2D("M450 282Q484 276 518 280L529 286 526 421 516 428 460 426 450 420Z");
const SECOND = new Path2D("M558 304Q607 297 668 300L683 307 685 418 677 427 566 428 557 422Z");
const BOOT = new Path2D("M-12-16 -2-17 0-5 3 0 11 2 15 4 15 7 8 9 -11 8 -14 5 -13-2Z");
const MUCK = new Path2D("M-9-3 -4-5 -1-4 3-6 8-2 10 5 5 8 -7 7Z");

function conduit(ctx,points) {
  stroke(ctx,points,"#372c26",6.4);
  stroke(ctx,points,"#82705b",3.7);
  stroke(ctx,points,"#a49277",.85);
}

function pump(ctx,state,diverter,texture) {
  const x=diverter.x, y=diverter.y;
  timber(ctx,[281,283],[388,281],6,texture);
  conduit(ctx,[[681,411],[695,411],[696,258],[354,257],[350,268]]);
  conduit(ctx,[[303,280],[311,287],[393,285],[451,293]]);
  conduit(ctx,[[379,281],[393,269],[556,269],[595,285],[595,294]]);
  const ratio=Math.max(0,Math.min(1,(x-303)/76));
  const delivery=Math.min(1,Math.max(0,(425-state.feederDepth)/8.32));
  if (delivery*(1-ratio)>.015) stroke(ctx,[[452,292],[455,298],[459,state.shadowX]],"#b1b19a",1+delivery*(1-ratio)*2);
  if (delivery*ratio>.015) stroke(ctx,[[595,292],[595,300],[594,state.feederDepth]],"#b1b19a",1+delivery*ratio*2);
  timber(ctx,[x-4,y],[349,266],6,texture);
  rivet(ctx,x,y,4);
  stroke(ctx,[[x,y-2],[x+3,y-11],[x+7,y-12]],rubbedEdge(state,diverter),3);
}

function measuringGlass(ctx,gauge,lower) {
  conduit(ctx,[[439,334],[445,334],[454,332]]);
  conduit(ctx,[[439,402],[449,402],[454,403]]);
  ctx.fillStyle="#37362e";
  ctx.fillRect(433,289,11,133);
  ctx.fillStyle=linear(ctx,[433,0],[445,0],[[0,"#777b70"],[.23,"#acb1a0"],[.49,"#7d8c80"],[1,"#535e53"]]);
  ctx.fillRect(434,gauge.y,9,423-gauge.y);
  stroke(ctx,[[433,288],[433,423],[445,423],[445,288]],"#ac9776",1.6);
  stroke(ctx,[[435,gauge.y],[442,gauge.y]],"#f1deae",1.45);
  for (let y=293;y<421;y+=9) stroke(ctx,[[447,y],[451,y]],"#b9a582",1.1);
  for (const y of [334,402]) rivet(ctx,439,y,4.2);
  if (lower.state!==2) weed(ctx,lower.x,lower.y);
  notch(ctx,427,368);
}

function weed(ctx,x,y) {
  ctx.save();ctx.translate(x,y);
  path(ctx,MUCK,"#4e4b31","#978453");
  stroke(ctx,[[6,1],[8,7],[5,13],[8,16]],"#8b8551",1.8);
  stroke(ctx,[[-3,3],[-6,8],[-5,13]],"#747045",1.2);
  ctx.restore();
}

function props(ctx,state,texture) {
  const [hook,,gate,shelf,boot]=state.props;
  const edge=rubbedEdge(state,hook);
  rope(ctx,[[236,303],[236,318],[hook.x-42,hook.y+29]],1.3);
  ironWheel(ctx,236,304,(hook.x-274)/9);
  stroke(ctx,[[hook.x-10,hook.y-2],[hook.x-28,hook.y+14],[hook.x-42,hook.y+29]],"#a9875f",5.5);
  stroke(ctx,[[hook.x-18,hook.y+5],[hook.x-7,hook.y-7],[hook.x+1,hook.y-6],[hook.x,hook.y]],edge,2.7);
  if(state.props[8].state===2)weed(ctx,hook.x,hook.y);
  rope(ctx,purchaseLine(gate),2.2);
  timber(ctx,[gate.x,gate.y+3],[gate.x,gate.y+46],8,texture);
  rivet(ctx,gate.x,gate.y,4.1);
  ironWheel(ctx,547,324,(413-gate.y)/10);
  const grip=sumpGrip(gate);
  rope(ctx,[[grip.x,grip.y-6],[grip.x-4,grip.y],[grip.x-3,grip.y+5],[grip.x+2,grip.y+4],[grip.x+3,grip.y],[grip.x,grip.y-6]],2.5);
  timber(ctx,[shelf.x-36,shelf.y],[shelf.x+31,shelf.y-2],9,texture);
  rope(ctx,[[665,306],[666,shelf.y-3]],1.6);
  rivet(ctx,shelf.x,shelf.y,2.4);
  rope(ctx,[[465,288],[468,319],[boot.x-7,boot.y-13]],1.2);
  placement(ctx,boot,() => {
    path(ctx,BOOT,"#4e362b","#ad8968");
    grain(ctx,BOOT,texture);
    stroke(ctx,[[-9,-14],[-5,-15],[-3,-8]],"#c39a73",1);
  });
}

function gangplank(ctx,exit,texture) {
  const x=exit.x-31,y=exit.y+5.5,a=exit.angle;
  const end=[x-38*Math.cos(a),y+38*Math.sin(a)];
  timber(ctx,[x,y+2.5],[end[0],end[1]+2.5],5.5,texture);
  rivet(ctx,x,y,3.5);
  rope(ctx,[[x+13,y-32],[end[0]+3,end[1]+1]],1.1);
}

export function gaugeStation(ctx,state,texture) {
  const diverter=state.props[1], gauge=state.props[5], exit=state.props[6], lower=state.props[8];
  if (!lower) return;
  accessLanding(ctx,exit,texture);
  gangplank(ctx,exit,texture);
  conduit(ctx,[[522,416],[536,420],[565,417]]);
  basinShell(ctx,FIRST,texture,[450,530,276,428]);
  basinShell(ctx,SECOND,texture,[556,687,298,429]);
  water(ctx,FIRST,[448,532],state.shadowX,state.basins?.[0],state);
  water(ctx,SECOND,[555,687],state.feederDepth,state.basins?.[1],state);
  pump(ctx,state,diverter,texture);
  measuringGlass(ctx,gauge,lower);
  props(ctx,state,texture);
}
