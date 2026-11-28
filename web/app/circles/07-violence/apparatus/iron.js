import { socket, clew, shoeOutline, curtainHem, curtainPanel } from "./outlines.js";
import { grain, lampGlow, linear, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ballast } from "../../../scenery/fittings/pulley.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { hangingIron,ports } from "./fire-curtain.js";
import { ironMatte } from "./fire-matte.js";
import { propPicture } from "../../../scenery/plates/prop-picture.js";
import { fittedPrint } from "../../../scenery/kit/salvaged.js";

const FERRULE=new Path2D(socket.svg);
const CLEW=new Path2D(clew.svg);
const SHOE=new Path2D(shoeOutline.svg);
const CUT=new Path2D(curtainHem.svg);

export function timeOf(state){return state.reducedMotion?0:state.time;}

export function mortise(ctx,prop){
  placement(ctx,prop,()=>{
    path(ctx,FERRULE,"#655b4f","#c0ac8b");
    rivet(ctx,-6,2,1.4);rivet(ctx,6,1,1.4);
    stroke(ctx,[[-5,-4],[-4,1],[-1,5],[4,3]],"#3d3934",1.2);
  });
}

export function handle(ctx,state,prop){
  placement(ctx,prop,()=>{
    path(ctx,CLEW,"#a28d71",rubbedEdge(state,prop));
    stroke(ctx,[[-5,-8],[0,-11],[4,-10]],"#d1b48e",1.4);
  });
}

export function pig(ctx,state,prop,texture,scale=.66) {
  placement(ctx,prop,()=>{
    ctx.scale(scale,scale);ballast(ctx,state,prop,texture);
  });
}

export function lamp(ctx,state,prop,texture,scale=.75) {
  placement(ctx,prop,()=>{
    ctx.scale(scale,scale);theatreLamp(ctx,state,prop,texture);
  });
}

export function shoe(ctx,state,prop,texture){
  placement(ctx,prop,()=>{
    path(ctx,SHOE,"#9b7960",rubbedEdge(state,prop));grain(ctx,SHOE,texture);
    if(fittedPrint(ctx,"sill-float",SHOE,[-16,-11,32,18]))return;
    stroke(ctx,[[-13,2],[-7,5],[6,5],[12,2]],"#c1a784",1.3);
    rivet(ctx,-8,-1,2);
  });
}

export function counterline(ctx,state,prop,top,at){
  rope(ctx,[[prop.x,prop.y-6],[top[0]-6,top[1]],[top[0],top[1]-7],at],1.85);
  ironWheel(ctx,top[0],top[1],prop.y/10);
  handle(ctx,state,prop);
}

function engravedIron(ctx,texture){
  const sheet=new Path2D(curtainPanel.svg);
  path(ctx,sheet,linear(ctx,[-43,-110],[39,2],[[0,"#55463b"],[.45,"#665346"],[.66,"#443c35"],[1,"#352f2c"]]),"#85725e");
  grain(ctx,sheet,texture);
  for(const y of [-95,-63,-31]){
    stroke(ctx,[[-48,y],[-9,y+1],[13,y],[48,y+1]],"#302d29",2.8);
    stroke(ctx,[[-48,y-1],[5,y-1],[47,y]],"#8c7863",.8);
    for(const x of [-45,-22,6,31,46])rivet(ctx,x,y-3,1);
  }
  for(const [x,y] of [[-21,-110],[24,-94],[-1,-60],[-13,-28]]){
    stroke(ctx,[[x,y],[x+1,y+20],[x-2,y+29]],"#392f2a",1);
  }
  path(ctx,CUT,"#695242","#9a8066");grain(ctx,CUT,texture);
  stroke(ctx,[[-46,-2],[-13,0],[45,-2]],"#b19373",2);
}

export function ironCurtain(ctx,state,texture){
  const pose=hangingIron(state);
  if(!pose)return;
  ctx.save();ctx.translate(pose.x,pose.y);ctx.rotate(pose.tilt);ctx.scale(pose.width/100,1);
  ctx.clip(ironMatte(),"evenodd");
  const iron=propPicture("scarred-iron-curtain");
  if(iron)ctx.drawImage(iron,-51,-127,102,131);
  else engravedIron(ctx,texture);
  for(const [x,y,w,h] of ports){
    ctx.strokeStyle="#8d8175";ctx.lineWidth=.95;ctx.beginPath();
    ctx.ellipse(x,y+.25,w+.4,h+.45,0,.08,Math.PI*.94);ctx.stroke();
  }
  ctx.restore();
}

export function upright(ctx,x,left,top,texture){
  timber(ctx,[x+1,420],[x,top],9,texture);
  timber(ctx,[x,top+43],[x+(left?36:-36),top+5],5.5,texture);
}

export function warm(ctx,p){if(p.interactive)lampGlow(ctx,p.x,p.y,22,.38);}
