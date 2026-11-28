import { bellKey, bellTab } from "./outlines.js";
import { grain, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { surveyTable } from "./survey-art.js";
import { desk, lantern, leaf, peg, slate, tail, witness } from "./archive.js";

const BELL=new Path2D("M-15 9Q-8 3-8-7Q-7-15-1-15Q5-15 7-8Q8 2 15 8L14 12Q0 15-16 12Z");
const KEY=new Path2D(bellKey.svg);
const TAB=new Path2D(bellTab.svg);

function record(ctx,s,p,t,stamp) {
  leaf(ctx,s,p,t,false);
  if(p.state!==2)return;
  stroke(ctx,[[p.x-15,p.y+3],[p.x+15,p.y+3]],"#9e7961",1);
  const strokeX=p.x+(stamp?7:-6);
  stroke(ctx,[[strokeX-5,p.y+3],[strokeX,p.y-6],[strokeX+4,p.y+3]],"#53342f",1.8);
}

function clockwork(ctx,s,spring,inspector,t) {
  const axis=[429,335],phase=s.gate;
  ironWheel(ctx,...axis,phase*Math.PI*4);
  ironWheel(ctx,501,332,-phase*Math.PI*6);
  timber(ctx,[spring.x,spring.y],axis,4.3,t);
  rope(ctx,[[501,321],[557,310],[inspector.x,inspector.y]],1.4);
  timber(ctx,[inspector.x-6,226],[inspector.x-4,inspector.y],4,t);
  stroke(ctx,[[inspector.x-5,inspector.y],[inspector.x+6,inspector.y+3]],"#d5ac79",3.8);
}

export function earlyBell(ctx,s,t) {
  surveyTable(ctx,s,t);
  const [cue,turner,tab,lamp,spring,cord,page,a,b,early,late,inspector,markA,markB]=s.props;
  if(!markB)return;
  desk(ctx,[268,731,412],t);slate(ctx,[417,280,234,82],t);
  record(ctx,s,markA,t,false);record(ctx,s,markB,t,true);
  for(const p of [page,a,b,early,late])peg(ctx,p);
  leaf(ctx,s,cue,t);clockwork(ctx,s,spring,inspector,t);
  for(const [p,shape] of [[turner,KEY],[tab,TAB]])placement(ctx,p,()=>{
    path(ctx,shape,"#927654","#d1b28a");grain(ctx,shape,t);rivet(ctx,0,-5,2.1);
  });
  stroke(ctx,[[570,290],[585,286],[596,290]],"#443b38",2);
  stroke(ctx,[[570,290-s.feederDepth],[585,286-s.feederDepth],[596,290-s.feederDepth]],"#65514d",1.8);
  lantern(ctx,s,lamp,t,true);tail(ctx,s,lamp);
  rope(ctx,[[cord.x,cord.y],[cord.x,265],[691,265],[680,245]],1.7);
  ctx.save();ctx.translate(680,243);ctx.rotate(.08*Math.sin(s.gate*14));
  path(ctx,BELL,"#927656","#b8a282");grain(ctx,BELL,t);ctx.restore();
  rivet(ctx,spring.x,spring.y,5.8);oval(ctx,cord.x,cord.y,3.4,7.8,"#b19a78");
  witness(ctx,cord);
}
