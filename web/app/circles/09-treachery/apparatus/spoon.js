import { rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { beam, lantern, witness } from "../../06-heresy/apparatus/archive.js";
import { bell, bench, iceSlab, silver, tail } from "./dock.js";
import { memoryBowl, witnessImage } from "./memory.js";

export function spoonRoom(ctx,s,t) {
  const [left,right,lamp,mirror,brake,spoon,bowl,pendulum,hub]=s.props;
  if(!hub)return;
  bench(ctx,267,725,415,t);iceSlab(ctx,[285,226,312,6],t);
  for (const p of [left,right]){
    timber(ctx,[p.x,412],[p.x,p.y],6,t);
    stroke(ctx,[[p.x-7,p.y],[p.x+6,p.y]],"#c0ad90",4.2);
    stroke(ctx,[[p.x-4,p.y+4],[p.x+5,p.y+2]],"#786e61",1.4);
  }
  timber(ctx,[left.x,left.y],[right.x,right.y],6,t);
  rope(ctx,[[328,263],[pendulum.x,pendulum.y-17]],1.5);bell(ctx,pendulum,t);
  timber(ctx,[680,383],[brake.x,brake.y],6,t);rivet(ctx,brake.x,brake.y,4);
  const view=Math.max(.11,1-Math.abs(s.shadowX)/55);
  const time=s.kitchenExtinguished?null:(s.time??0);
  memoryBowl(ctx,bowl,view,time,s.shadowX*.48);
  beam(ctx,[lamp.x,lamp.y],[bowl.x,bowl.y],.53);
  beam(ctx,[bowl.x,bowl.y],[hub.x,hub.y],.47);
  beam(ctx,[hub.x,hub.y],[spoon.x,Math.max(180,Math.min(420,s.targetX))],.51);
  silver(ctx,s,mirror,hub,t);lantern(ctx,s,lamp,t);tail(ctx,s,lamp);
  const bounced=view*Math.max(0,1-Math.abs(s.targetX-spoon.y)/18);
  witnessImage(ctx,spoon,bounced,time);
  stroke(ctx,[[spoon.x-6,spoon.y+2],[spoon.x-23,spoon.y+8]],"#b5b2a4",2.4);witness(ctx,spoon);
}
