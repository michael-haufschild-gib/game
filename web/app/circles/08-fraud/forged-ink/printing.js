import { stroke } from "../../../scenery/kit/material.js";
import { coverPoint,masterPoint } from "./geometry.js";

// On the old sheet the cross has two separate entries; the fish was drawn
// tail first. The old woman's short rule ends in two pooled touches.
const marks=[
  [[.22,.35],[.25,.45],[.29,.61],[.33,.7]],
  [[.32,.33],[.29,.43],[.26,.56],[.215,.68]],
  [[.43,.63],[.43,.43],[.49,.55],[.54,.46],[.58,.43],[.63,.48],[.65,.54],
    [.62,.61],[.58,.64],[.54,.63],[.49,.55],[.43,.63]],
  [[.77,.7],[.768,.64],[.774,.55],[.772,.46],[.779,.35],[.778,.29]],
];
const flourish=[
  [.1,.65],[.15,.58],[.21,.56],[.29,.56],[.38,.5],[.47,.36],[.49,.25],
  [.47,.21],[.43,.25],[.4,.36],[.4,.49],[.43,.61],[.48,.64],[.53,.59],
  [.59,.45],[.63,.38],[.61,.51],[.61,.62],[.65,.64],[.72,.56],[.79,.45],[.87,.39],[.93,.4],
];
function trace(ctx,sheet,points,project,ink,nib){
  stroke(ctx,points.map(([u,v])=>project(sheet,u,v)),ink,nib);
}
export function neighbours(ctx,sheet){
  for(const mark of marks)trace(ctx,sheet,mark,masterPoint,"#44362c",1.6);
  for(const v of [.29,.69]){
    const [x,y]=masterPoint(sheet,.774,v);
    ctx.fillStyle="#392f26";ctx.fillRect(x-.67,y-.5,1.35,1.07);
  }
}
function wicking(ctx,sheet){
  for(let i=0;i<8;i++){
    const u=.79+.017*i,v=.46-.012*i;
    const length=sheet.wet*(.073+.052*((i*5)%7)/6);
    const fibre=[[u,v],[u+.008,v+length*.4],[u-.003,v+length],[u+.01,v+length*1.2]];
    trace(ctx,sheet,fibre,coverPoint,"rgba(91,66,84,.54)",.77);
  }
}
export function cityHand(ctx,sheet){
  trace(ctx,sheet,flourish,coverPoint,"#5d4c50",1.5);
  trace(ctx,sheet,flourish.slice(7,15),coverPoint,"#4a3b40",2.1);
  if(sheet.wet>.02)wicking(ctx,sheet);
}
