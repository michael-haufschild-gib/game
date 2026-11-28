import { loop } from "./outlines.js";
import { grain, lampGlow, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { bollard, flowLines, mooring, wake } from "./river.js";
import { witnessBox } from "./jetty.js";

const LOOP=new Path2D(loop.svg);
const MUD=new Path2D("M483 417Q488 406 500 409Q506 398 518 405Q524 393 537 400Q547 395 557 407Q563 403 574 415L571 420Z");

export function bellCord(ctx,state,texture) {
  const [tie,strop,end,axle,near,far,knots,raft]=state.props;
  const t=state.reducedMotion?0:state.time;
  flowLines(ctx,[328,381,384,32],.68,t,"rgba(192,185,160,.44)");
  for(const p of [near,far]) bollard(ctx,p,texture);
  mooring(ctx,tie,raft,2.0+8*(1-state.feederDepth));
  wake(ctx,raft.x,raft.y+12,.6,t);
  witnessBox(ctx,raft,texture);
  timber(ctx,[raft.x-29,raft.y+13],[raft.x+31,raft.y+11],7,texture);
  const arm={x:raft.x+53+state.feederDepth*13,y:raft.y-23};
  timber(ctx,[raft.x,raft.y-6],[arm.x,arm.y],6,texture);
  if(strop.state===2) rope(ctx,[[arm.x,arm.y],[axle.x-9,axle.y],[axle.x,axle.y+7],[axle.x+10,axle.y-1],[arm.x+2,arm.y]],2.1);
  else placement(ctx,strop,()=>{path(ctx,LOOP,"#907766",rubbedEdge(state,strop));grain(ctx,LOOP,texture);});
  path(ctx,MUD,"#665f50","#968975");grain(ctx,MUD,texture);
  ironWheel(ctx,axle.x,axle.y,state.progress*4.9);
  rope(ctx,[[knots.x,knots.y+8],[knots.x-12,knots.y+20],[axle.x-6,axle.y+3],[axle.x-3,axle.y-7],[end.x,end.y]],2.3);
  for(let i=0;i<9;i++){
    const y=knots.y+3+i*4;
    oval(ctx,knots.x,y,i===8?4:2,i===8?1.8:1.25,i===8?"#b78772":"#c5ad88");
  }
  stroke(ctx,[[end.x-2,end.y-5],[end.x+2,end.y+6]],rubbedEdge(state,end),3.4);
  rivet(ctx,axle.x,axle.y,2.8);
  if(knots.interactive) lampGlow(ctx,knots.x,knots.y+5,19,.30);
}
