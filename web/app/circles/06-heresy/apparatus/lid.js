import { cut,castSheet } from "../../../cast/shades/paper.js";
import { burialLid } from "./outlines.js";
import { wick } from "../../../engine/wicks.js";

// Project the underside of the movable marble lid. The sleeve can enter the
// same real opening the rocker and felt chock make, down to its last sliver.
function lip(lid){
  const cs=Math.cos(lid.angle),sn=Math.sin(lid.angle);
  return burialLid.points.slice(5,9).map(([x,y])=>[lid.x+x*cs-y*sn,lid.y+x*sn+y*cs]);
}
export function underMarble(ctx,s){
  const art=castSheet("buried-company");if(!art)return;
  const lid=s.props[5],opening=Math.max(0,(348-lid.y)/20);
  const edge=lip(lid);
  ctx.save();ctx.beginPath();ctx.moveTo(...edge[0]);
  for(const point of edge.slice(1))ctx.lineTo(...point);
  ctx.lineTo(419,356);ctx.lineTo(602,356);ctx.closePath();ctx.clip();
  const exposure=s.targetX*opening,fold=s.complete?1:.2+exposure*.34;
  const breath=s.reducedMotion?0:Math.sin((s.time??0)*1.21);
  const glare=ctx.createLinearGradient(0,324,0,357);
  glare.addColorStop(0,"#352927");glare.addColorStop(.66,"#765041");glare.addColorStop(1,"#3e2928");
  ctx.fillStyle=glare;ctx.fillRect(415,310,190,47);
  ctx.save();ctx.translate(534+fold*5,351+breath*.32);ctx.rotate(-.78+fold*.61);
  cut(ctx,art,2172,[1770,10,402,647],[-6,-19,14,26]);ctx.restore();
  ctx.save();ctx.translate(494,361);ctx.rotate(-.17+fold*.16);
  cut(ctx,art,2172,[611,201,486,505],[0,-27-opening*3,36,35]);ctx.restore();
  ctx.restore();
  if(opening>.025)wick(ctx,lid.x+13,351,80,.30*opening,1);
}
