import { windowGlass } from "./outlines.js";
import { grain, lampGlow, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { servingLeaves } from "../grease-window/leaves.js";
import { hanger,lightFrame,proofClip,spring } from "../grease-window/frame.js";

const GLASS = new Path2D(windowGlass.svg);

function lamp(ctx,s,item,t,facing) {
  ctx.save(); ctx.translate(item.x,item.y);ctx.scale(facing,1);
  theatreLamp(ctx,s,item,t); ctx.restore();
}

export function greaseWindow(ctx,s,t) {
  const [,,,glass,side,clip,left,right,rear]=s.props;
  if (!rear) return;
  hanger(ctx,t);timber(ctx,[488,378],[616,377],7,t);
  lamp(ctx,s,rear,t,1);
  lampGlow(ctx,rear.x+15,rear.y-15,61,.21*s.shadowX);
  lightFrame(ctx,s,t,left,right,glass);
  ctx.save(); ctx.translate(612,383); ctx.rotate(glass.angle); ctx.translate(0,-52);
  path(ctx,GLASS,"rgba(149,158,125,.52)","#c0b69a"); grain(ctx,GLASS,t);
  stroke(ctx,[[-20,-23],[2,-29],[14,-28]],"#b9baa3",1.15);
  ctx.restore();
  stroke(ctx,[[612,383],[glass.x,glass.y]],"#7b684e",3.5);
  rivet(ctx,612,383,4.6);rivet(ctx,glass.x,glass.y,2.6);
  servingLeaves(ctx,s,t,left,right);spring(ctx,left);spring(ctx,right);
  stroke(ctx,[[side.x,247],[side.x,398]],"#706352",2.6);
  lamp(ctx,s,side,t,-1);proofClip(ctx,clip,s.complete);
}
