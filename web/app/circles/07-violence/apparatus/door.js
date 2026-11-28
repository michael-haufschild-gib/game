import { copyistsBoard } from "../boardends/paper.js";
import { doorProp } from "../../../scenery/kit/mating.js";
import { lampGlow, oval, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { counterline, handle, ironCurtain, mortise, pig, upright, warm } from "./iron.js";
import { reservoir } from "./cistern.js";
import { oldScene } from "./shadows.js";

function copyBoard(ctx,state,p,written,texture){
  if(p.visible)copyistsBoard(ctx,{...p,angle:p.state===1?-.11:0},written,texture,rubbedEdge(state,p));
}

function upperWalk(ctx,state,texture,upper,water){
  const tilt=state.shadowX;
  timber(ctx,[348,278],[upper.x,upper.y],7.7,texture);
  for(const f of [.12,.49,.83]){
    const x=348+(upper.x-348)*f,y=278+(upper.y-278)*f;
    timber(ctx,[x,y],[x,y-15],2.8,texture);
  }
  rope(ctx,[[349,263],[392,265-tilt*10],[upper.x,upper.y-15]],1.35);
  timber(ctx,[437,316],[445,301],5.5,texture);
  reservoir(ctx,[344,334,51,58],state,0,texture);
  const line=[[upper.x,upper.y-1],[449,260],[374,258],[water.x,334]];
  rope(ctx,line,1.55);ironWheel(ctx,449,264,water.y*.06);
}

export function door(ctx,state,texture){
  const [bypass,weight,haul,brace,written,bare,sill,a,b,shoe,r1,r2,curtain,upper,water]=state.props;
  oldScene(ctx,state,565,325,1.04,texture);
  upright(ctx,526,true,218,texture);upright(ctx,606,false,218,texture);
  timber(ctx,[523,219],[609,219],9,texture);
  ironCurtain(ctx,state,texture);
  upperWalk(ctx,state,texture,upper,water);
  timber(ctx,[315,375],[400,375],5.8,texture);
  handle(ctx,state,bypass);
  if(state.flow>.01)stroke(ctx,[[321,358],[337,350],[347,350],[354,water.y]],"#be9978",1+2*state.flow);
  counterline(ctx,state,haul,[517,232],[568,curtain.y-45]);
  for(const eye of [a,b,shoe])mortise(ctx,eye);
  rope(ctx,[[a.x,a.y],[449,264]],1.45);rope(ctx,[[b.x,b.y],[b.x,234],[584,curtain.y-31]],1.45);
  pig(ctx,state,weight,texture);
  timber(ctx,...doorProp(brace),6.8,texture);
  rivet(ctx,brace.x,brace.y,2.1);
  for(const rest of [r1,r2]){
    timber(ctx,[rest.x-19,rest.y+8],[rest.x+18,rest.y+7],5.6,texture);
    timber(ctx,[rest.x-9,rest.y+10],[rest.x-13,419],5,texture);
  }
  copyBoard(ctx,state,written,true,texture);copyBoard(ctx,state,bare,false,texture);
  warm(ctx,sill);
  if(state.complete){oval(ctx,sill.x,400,18,2,"rgba(39,28,24,.35)");lampGlow(ctx,sill.x,390,23,.14);}
}
