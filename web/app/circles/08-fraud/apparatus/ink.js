import { wick as wickShape } from "./outlines.js";
import { controlLine } from "../../../scenery/kit/control-lines.js";
import { grain, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { water } from "../../../scenery/fittings/flume.js";
import { warm } from "../../07-violence/apparatus/iron.js";
import { bar, desk, pin } from "./pressroom.js";
import { contestedSheet } from "../forged-ink/paint.js";
import { basinLine } from "../../../effects/water/vessel.js";

const STRIP=new Path2D(wickShape.svg);
const BATH=new Path2D("M393 352 552 352 549 394 397 396Z");

// Only the part of the blotter actually under the native surface goes
// behind the water. The tide below the farther strip can differ.
function belowSurface(ctx,p,surface){
  ctx.save();ctx.clip(BATH);
  const water=new Path2D();
  water.moveTo(...surface[0]);for(const at of surface.slice(1))water.lineTo(...at);
  water.lineTo(554,395);water.lineTo(393,395);water.closePath();ctx.clip(water);
  ctx.translate(p.x,p.y);ctx.rotate(p.angle);
  path(ctx,STRIP,"rgba(41,67,65,.45)");
  ctx.restore();
}

function wick(ctx,p,band,rise,texture){
  placement(ctx,p,()=>{
    ctx.rotate(p.angle);
    path(ctx,STRIP,"#c7b899","#d6c6aa");grain(ctx,STRIP,texture);
    ctx.save();ctx.clip(STRIP);
    const wet=37-45*rise;
    ctx.fillStyle="#aaa88f";ctx.fillRect(-13,wet,27,39-wet);
    const yy=band-p.y;
    for(let j=0;j<4;j++) {
      const x=-7+3*j;
      const spread=p.angle?9:rise*(p.id===0?3:.5);
      stroke(ctx,[[x,yy+spread],[x+3,yy-spread],[x+5,yy+1]],p.id===0?"#766f76":"#504e46",1.3+j*.22);
    }
    ctx.restore();rivet(ctx,0,-11,1.7);
  });
}

export function ink(ctx,state,texture){
  const [a,b,,master,peg]=state.props;
  desk(ctx,377,682,399,texture);
  path(ctx,BATH,"#726452","#b29a78");grain(ctx,BATH,texture);
  water(ctx,BATH,[393,554],365,state.basins?.[0],state);
  timber(ctx,[382,401],[382,265],7,texture);timber(ctx,[382,266],[529,265],5.7,texture);
  for(const p of [a,b]){
    const tail={x:p.x-23,y:381-(p.y-298)*.55};
    rope(ctx,controlLine(state.scene,p,tail),1.5);
    ironWheel(ctx,p.x-8,271,p.y*.07);bar(ctx,tail);
  }
  wick(ctx,a,state.shadowX,state.feederDepth,texture);
  wick(ctx,b,state.targetX,state.seatShadowX,texture);
  const surface=basinLine(393,554,365,state.basins?.[0]);
  for(const p of [a,b])belowSurface(ctx,p,surface);
  stroke(ctx,[[393,355],[395,394],[550,394],[553,353]],"#ad9474",3);
  timber(ctx,[620,351],[622,397],3.8,texture);pin(ctx,peg);
  warm(ctx,master);
  contestedSheet(ctx,state,texture);
}
