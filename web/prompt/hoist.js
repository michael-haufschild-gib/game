import { oval,stroke,rivet } from "../rigging/material.js";
import { rope } from "../rigging/workshop.js";
import { promptLantern } from "./lantern.js";
import { fallPath,fastEnd,loadHook,upperTurn } from "./lift-layout.js";

function wheel(ctx,x,y,rise) {
  oval(ctx,x,y,6,6,"#463b32");oval(ctx,x,y,4.3,4.3,"#9d8666");
  const dx=3.9*Math.cos(rise),dy=3.9*Math.sin(rise);
  stroke(ctx,[[x-dx,y-dy],[x+dx,y+dy]],"#5b4c3d",1.2);
  rivet(ctx,x,y,1.35);
}
export function drawLampLift(ctx,hook,fall) {
  if(!fall)return;
  rope(ctx,[[hook.x-4,hook.y-2],[hook.x-4,loadHook[1]],loadHook],1.7);
  rope(ctx,fallPath(fall),1.9);
  for(const [x,y] of [loadHook,upperTurn])wheel(ctx,x,y,fall.y/6);
  wheel(ctx,fall.x,fall.y-7,-fall.y/6);
  rivet(ctx,...fastEnd,2.5);
  stroke(ctx,[[hook.x-5,hook.y-1],[hook.x-4,hook.y+3],[hook.x,hook.y+4],[hook.x+3,hook.y+1]],"#b3976b",1.7);
  stroke(ctx,[[fall.x,fall.y-9],[fall.x,fall.y+4]],"#6c4930",4.2);
  rivet(ctx,fall.x,fall.y+4,2.1);
  oval(ctx,hook.x,241,11,11,"rgba(51,49,45,.62)");
  ctx.beginPath();ctx.ellipse(hook.x,241,9,9,0,0,Math.PI*2);
  ctx.strokeStyle="#b19b77";ctx.lineWidth=2;ctx.stroke();
  if(hook.state===2)promptLantern(ctx,hook.x,hook.y);
}
