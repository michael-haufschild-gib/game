import { lampGlow, oval, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { beam, leaf, peg, witness } from "../../06-heresy/apparatus/archive.js";
import { drawLampLift } from "../../../scenery/practicals/prompt/hoist.js";
import { bench, iceSlab, silver, tail } from "./dock.js";
import { memoryBowl } from "./memory.js";

function retainingWax(ctx,s,drop) {
  const amount=1-s.progress;
  const wax=ctx.createLinearGradient(547,319,569,352);
  wax.addColorStop(0,"#cab58b");wax.addColorStop(1,"#897967");
  ctx.beginPath();ctx.moveTo(545,327);ctx.quadraticCurveTo(556,318,571,325);
  ctx.lineTo(569,331);ctx.quadraticCurveTo(563,331,560,332+8*amount);
  ctx.quadraticCurveTo(553,331,545,333);ctx.fillStyle=wax;ctx.fill();
  if(drop.state===2)oval(ctx,drop.x,drop.y,3.8,Math.max(1.5,4.8*(1-s.water)),wax);
}

export function lostKitchen(ctx,s,t) {
  const [car,proof,mirror,keeper,spring,bowl,drop,hub,lamp,fall]=s.props;
  if(!lamp)return;
  bench(ctx,269,720,416,t);iceSlab(ctx,[327,281,273,6],t);
  timber(ctx,[594,416],[595,287],7,t);
  timber(ctx,[593,318],[564,288],4,t);
  timber(ctx,[552,415],[557,330],7,t);
  memoryBowl(ctx,bowl,s.shadowX,s.kitchenExtinguished?null:(s.time??0));leaf(ctx,s,proof,t);peg(ctx,spring);
  beam(ctx,[lamp.x,241],[car.x,car.y],Math.min(1,s.shadowX+s.gate));
  beam(ctx,[car.x,car.y],[bowl.x,bowl.y],s.shadowX);
  beam(ctx,[car.x,car.y],[560,327],s.gate);
  lampGlow(ctx,558,332,25,s.feederDepth*.46);
  retainingWax(ctx,s,drop);
  const from=[560,412],to=[689,Math.max(222,Math.min(420,s.targetX))];
  beam(ctx,from,[hub.x,hub.y],s.seatShadowX*.72);
  beam(ctx,[hub.x,hub.y],to,s.seatShadowX*.64);
  silver(ctx,s,mirror,hub,t);drawLampLift(ctx,lamp,fall);
  stroke(ctx,[[car.x-15,car.y+6],[car.x+12,car.y-6]],"#d5d0b8",4.2);
  rivet(ctx,car.x,car.y,3);tail(ctx,s,car);witness(ctx,keeper);
}
