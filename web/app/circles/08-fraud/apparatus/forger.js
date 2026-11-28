import { glass } from "./outlines.js";
import { evidenceLight,lightAt,upperPath } from "./proof-light.js";
import { proofScale,upperWick } from "./projection.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { castHand, muslin } from "../../07-violence/apparatus/shadows.js";
import { bar, desk, pin, sheet, strokes } from "./pressroom.js";

const GLASS=new Path2D(glass.svg);

function reflection(ctx,state,mirror,arm,texture){
  placement(ctx,mirror,()=>{
    ctx.rotate(mirror.angle);
    path(ctx,GLASS,linear(ctx,[-18,-7],[15,5],[[0,"#988d74"],[.43,"#c4c1a4"],[1,"#888979"]]),rubbedEdge(state,mirror));grain(ctx,GLASS,texture);
    stroke(ctx,[[-14,-4],[3,-5],[10,-4]],"#e1d6b4",1.25);rivet(ctx,0,3,2.1);
  });
  timber(ctx,[mirror.x,mirror.y+3],[mirror.x-5,399],3.5,texture);
  stroke(ctx,[[mirror.x+12,mirror.y+4],[arm.x,arm.y]],"#ae9270",2.4);bar(ctx,arm);
}

export function forger(ctx,state,texture){
  const [mirror,cover,card,arm,proof,a,b,c,up,down,light]=state.props;
  desk(ctx,401,688,400,texture);
  muslin(ctx,544,268,106,72,texture);
  stroke(ctx,[[546,331],[650,330]],"#a18b70",4);
  ctx.save();ctx.beginPath();ctx.rect(544,269,106,68);ctx.clip();
  castHand(ctx,[state.targetX,319],.70,-.46,"#574c40");ctx.restore();
  timber(ctx,[304,upperWick.y+12],[306,407],5.2,texture);upperPath(ctx,state,cover,texture);
  for(const foot of [a,b,c]){
    oval(ctx,foot.x,foot.y+4,10,3,"#ab9778");oval(ctx,foot.x,foot.y+4,7.5,1.8,"#716451");
  }
  for(const stop of [up,down])pin(ctx,stop);
  for(const x of [368,380])timber(ctx,[x,393],[x,286],4.8,texture);
  lightAt(ctx,state,light,texture,.63);
  timber(ctx,[351,347],[503,346],4.6,texture);sheet(ctx,cover,texture,.78,true);
  sheet(ctx,card,texture,proofScale);evidenceLight(ctx,state,card,mirror,light);
  reflection(ctx,state,mirror,arm,texture);
  if(proof.interactive||state.complete)strokes(ctx,proof.x,proof.y,.65);
}
