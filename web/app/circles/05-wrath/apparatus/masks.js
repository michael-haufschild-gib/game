import { face } from "./outlines.js";
import { grain, lampGlow, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { bollard, cleatTail, documentSlip, ferry, flowLines, wake } from "./river.js";

const FACE=new Path2D(face.svg);
const SOCKET=new Path2D("M-6 0Q-2-4 4-1L5 1 2 3 -2 3Z");
const NOSE=new Path2D("M-1-11Q4-9 4-2L8 6 4 9 -2 7 0 3Z");
const DYES=[["#c4b199","#807d76"],["#cc998e","#856166"],["#c7b79d","#91866c"]];

function figurehead(ctx,index,texture) {
  const [light,dark]=DYES[index];
  path(ctx,FACE,linear(ctx,[-17,-19],[14,12],[[0,light],[.32,"#c9b198"],[.51,light],[1,dark]]),"#bcad95");
  grain(ctx,FACE,texture);
  for(const x of [-10,9]){
    ctx.save();ctx.translate(x,-7);
    path(ctx,SOCKET,"#4e4842","#a38975");
    ctx.restore();
  }
  path(ctx,NOSE,dark,"#bb9e85");
  const mouth=[[[ -9,11],[-4,9],[1,12],[8,11]],[[-7,12],[-2,9],[4,9],[7,12]],[[-9,9],[-3,12],[3,12],[9,8]]];
  stroke(ctx,mouth[index],"#634c44",1.9);
  stroke(ctx,[[-15,-17],[-12,-11],[-14,-8],[-11,-6]],"#877666",1.1);
  rivet(ctx,-17,-4,1.6);
}

function wetCord(ctx,start,end) {
  const points=[];
  for(let i=0;i<=10;i++){
    const t=i/10;
    points.push([start.x+(end.x-start.x)*t,start.y+(end.y-start.y)*t+8*Math.sin(t*Math.PI)]);
  }
  rope(ctx,points,1.4);
}

export function masks(ctx,state,texture) {
  const [bead,tie,leftLine,rightLine,a,b,c,low,high,skiff]=state.props;
  const t=state.reducedMotion?0:state.time;
  flowLines(ctx,[344,369,333,37],.72,t,"rgba(171,172,156,.50)");
  const left={x:382,y:360},right={x:655,y:356};
  for(const cleat of [left,right,low,high]) bollard(ctx,cleat,texture);
  for(const [from,mask] of [[left,a],[tie,b],[right,c]]) wetCord(ctx,from,mask);
  for(const [mask,index] of [[a,0],[b,1],[c,2]]){
    wake(ctx,mask.x,mask.y+13,.48,t);
    placement(ctx,mask,()=>figurehead(ctx,index,texture));
  }
  for(const [end,post] of [[leftLine,left],[rightLine,right]]){
    rope(ctx,[[post.x,post.y],[end.x,end.y]],1.6);
    cleatTail(ctx,state,end,texture);
  }
  timber(ctx,[high.x-12,high.y+9],[high.x+8,high.y+9],4.8,texture);
  oval(ctx,bead.x,bead.y,5.3,4.4,"#9c6e41");
  oval(ctx,bead.x-1.2,bead.y-1.1,3.3,2.5,rubbedEdge(state,bead));
  if(skiff.interactive && !(state.hearing && state.passed)){
    ferry(ctx,skiff,texture);
    documentSlip(ctx,{x:skiff.x,y:skiff.y-7},texture);
    lampGlow(ctx,skiff.x,skiff.y-6,15,.23);
  }
}
