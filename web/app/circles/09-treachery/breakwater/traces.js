import { wipingRag } from "./hit-shapes.js";
import { path, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";

export function practice(ctx,room,texture){
  const p=room.props.find(item=>item.kind===1316);
  const lift=p.visible?383-p.y:0;
  const width=21*(1-lift/27);
  path(ctx,new Path2D("M118 402 200 402 211 399 205 406 126 410Z"),"#70817e","#a0aa9f");
  for(const x of [143,181]){
    stroke(ctx,[[x-width*.83,405],[x-width*.36,404],[x,405],[x+width*.6,406],[x+width,403]],"#d7dbbf",1.45);
  }
  if(!p.visible)return false;
  timber(ctx,[118,344],[118,404],4,texture);timber(ctx,[116,345],[166,344],4,texture);
  rope(ctx,[[134,345],[133,356],[136,361],[139,356],[139,345]],1.65);
  ctx.translate(134,399);ctx.rotate(-Math.atan2(lift,54));ctx.translate(-134,-399);
  stroke(ctx,[[125,397],[131,401],[181,401],[191,397]],"#8e9180",2.8);
  rope(ctx,[[181,398],[186,383],[189,382],[192,385],[188,397]],1.65);
  return true;
}
export function track(ctx,p,broken,texture) {
  for(const n of [0,6])stroke(ctx,[[p.x-53,393+n],[p.x-18,397+n],[p.x+14,397+n],[p.x+30,399+n]],"#7a7469",1.2);
  timber(ctx,[p.x-32,p.y+19],[p.x+29,p.y+19],5,texture);
  ctx.save();ctx.translate(p.x,p.y);
  path(ctx,new Path2D(wipingRag.svg),"#706a58","#a09372");
  for(const x of [-7,4,11])stroke(ctx,[[x-8,1],[x-1,6],[x+5,8]],"#a69a7c",1);
  if(broken)stroke(ctx,[[-2,-8],[-5,-2],[0,4],[-2,10]],"#dad7bb",1.45);
  ctx.restore();
}
