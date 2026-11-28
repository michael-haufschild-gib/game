import { gate, cork } from "./outlines.js";
import { grain, lampGlow, linear, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { water } from "../../../scenery/fittings/flume.js";
import { notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { bollard, ferry, flowLines } from "./river.js";

const UPPER=new Path2D("M377 306 391 299 519 303 529 314 530 421 379 421Z");
const LOWER=new Path2D("M550 309 559 303 702 300 713 310 710 424 552 424Z");
const LEAF=new Path2D(gate.svg);
const FLOAT=new Path2D(cork.svg);

function quay(ctx,shape,texture) {
  path(ctx,shape,linear(ctx,[0,301],[0,422],[[0,"#766d62"],[.47,"#645d53"],[1,"#373b39"]]),"#a3947c");
  grain(ctx,shape,texture);
  ctx.save();ctx.clip(shape);
  for(let row=0;row<7;row++){
    const y=310+row*16;
    stroke(ctx,[[370,y],[505,y+1],[625,y-1],[713,y+1]],"#4c4a41",1.8);
    for(let i=0;i<8;i++){
      const x=366+i*47+(row%2)*23;
      stroke(ctx,[[x,y],[x+1,y+16]],"#514d44",1.8);
    }
  }
  ctx.restore();
}

function witnessFloat(ctx,p,texture) {
  rope(ctx,[[p.x,301],[p.x,p.y]],1.2);
  placement(ctx,p,()=>{path(ctx,FLOAT,"#b59160","#d5bd91");grain(ctx,FLOAT,texture);});
}

function door(ctx,state,grip,texture) {
  ctx.save();
  ctx.translate(529,349);
  ctx.scale(Math.max(.1,1-state.gate*.86),1);
  path(ctx,LEAF,"#6f5946","#b29672");
  grain(ctx,LEAF,texture);
  for(const x of [3,14,25]) stroke(ctx,[[x,-2],[x+1,65]],"#423a30",1.5);
  stroke(ctx,[[-2,7],[33,7]],"#a49981",3);
  stroke(ctx,[[-2,56],[32,60]],"#a49981",3);
  ctx.restore();
  timber(ctx,[531,350],[grip.x+1,grip.y-2],4,texture);
  rivet(ctx,grip.x,grip.y,3.5);
  const strain=Math.min(1,Math.abs(state.shadowX-state.targetX)/80);
  stroke(ctx,[[grip.x,grip.y],[grip.x+5,grip.y+2],[grip.x+4+strain*9,grip.y+7-strain*4]],"#c9b09c",2.3);
}

export function fury(ctx,state,texture) {
  const [feed,pipe,gate,f1,f2,boat,towel]=state.props;
  const t=state.reducedMotion?0:state.time;
  quay(ctx,UPPER,texture);quay(ctx,LOWER,texture);
  water(ctx,UPPER,[377,530],state.shadowX,state.basins?.[0],state);
  water(ctx,LOWER,[551,712],state.targetX,state.basins?.[1],state);
  for(const p of [f1,f2]) witnessFloat(ctx,p,texture);
  timber(ctx,[311,371],[421,371],6,texture);
  notch(ctx,361,376);
  stroke(ctx,[[feed.x,feed.y+3],[feed.x+8,feed.y-13]],rubbedEdge(state,feed),3.4);
  stroke(ctx,[[483,409],[509,415],[553,415]],"#8a7d63",5);
  timber(ctx,[491,351],[491,418],4,texture);
  rivet(ctx,pipe.x,pipe.y,3.6);
  door(ctx,state,gate,texture);
  flowLines(ctx,[520,407,38,11],state.flow,t,"#a4a18a");
  ferry(ctx,boat,texture);
  if(towel.interactive){bollard(ctx,towel,texture);lampGlow(ctx,towel.x,towel.y,20,.3);}
}
