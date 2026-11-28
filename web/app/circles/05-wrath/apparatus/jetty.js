import { boxLid, tray } from "./outlines.js";
import { grain, lampGlow, linear, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { notch, timber } from "../../../scenery/kit/workshop.js";
import { jettyPlank,pileBrace } from "../../../scenery/kit/mating.js";
import { bollard, flowLines, mooring, wake } from "./river.js";

const BOX=new Path2D(boxLid.svg);
const CUP=new Path2D(tray.svg);

export function witnessBox(ctx,prop,texture) {
  ctx.save();ctx.translate(prop.x,prop.y);
  path(ctx,BOX,linear(ctx,[-20,-14],[16,12],[[0,"#958877"],[.4,"#968775"],[.45,"#726656"],[1,"#51483f"]]),"#b5a58d");
  grain(ctx,BOX,texture);
  stroke(ctx,[[-21,-6],[-9,-9],[16,-6],[23,-8]],"#c7b397",1.7);
  for(const x of [-13,15]) stroke(ctx,[[x,-12],[x+1,0],[x-1,11]],"#51483f",2.8);
  rivet(ctx,1,-6,2);
  ctx.restore();
}

export function jetty(ctx,state,texture) {
  const [tray,plank,brace,box,a,b,c,socket]=state.props;
  const t=state.reducedMotion?0:state.time;
  flowLines(ctx,[302,376,391,39],.9,t,"rgba(174,176,155,.48)");
  timber(ctx,[412,344],[645,344],9,texture);
  for(const pile of [a,b,c]){
    timber(ctx,[pile.x,345],[pile.x+4,419],10,texture);
    notch(ctx,pile.x+4,pile.y);
    wake(ctx,pile.x,pile.y+48,pile.id===6?.67:.33,t);
  }
  bollard(ctx,socket,texture);
  timber(ctx,...jettyPlank(plank),6.8,texture);
  rivet(ctx,plank.x,plank.y,2.1);
  timber(ctx,...pileBrace(brace),6.4,texture);
  rivet(ctx,brace.x,brace.y,1.8);
  placement(ctx,tray,()=>{
    path(ctx,CUP,"#9c8a70","#c4b399");
    oval(ctx,0,-3,20.4,3.2,"#7b8178");
    const spread=state.targetX*8.5+state.feederDepth*4.5;
    stroke(ctx,[[-spread,-3],[0,-4.5],[spread,-3]],"#d9cab0",1.3);
  });
  witnessBox(ctx,box,texture);
  if(state.complete){
    const x=box.x,y=box.y;
    timber(ctx,[x-21,y-12],[x+11,y-29],4,texture);
    path(ctx,new Path2D(`M${x-18} ${y-9}l13 -3 23 4 -12 5Z`),"#4c4138","#9a8971");
    stroke(ctx,[[x-12,y-9],[x-3,y-6],[x+6,y-7]],"#88765e",1.1);
  }
  if(box.x>650) mooring(ctx,{x:656,y:376},box);
  if(box.interactive) lampGlow(ctx,box.x,box.y,20,.22);
  stroke(ctx,[[plank.x-5,plank.y-2],[plank.x+1,plank.y-2-state.shadowX*5],[plank.x+7,plank.y-2]],"#d6c3a4",1.5);
}
