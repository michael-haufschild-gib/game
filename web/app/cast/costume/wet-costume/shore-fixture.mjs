import assert from "node:assert/strict";
import { enter } from "../../../game/testing/gestures-fixture.mjs";
import { area,piece } from "./seams.js";

export function band(water,key,far=false,from=0,to=area){
  const i=piece(key,far)*area;
  return water?Array.from(water.slice(i+from,i+to)).reduce((a,b)=>a+b,0)/(to-from):0;
}
export function until(j,ready,why){
  for(let i=0;i<1100;i++){
    j.tick(1/60);
    if(ready())return;
  }
  assert.fail(why+" "+JSON.stringify([j.trail.x,j.floorY,j.wasm.actor_get(4),j.narrative]));
}
export async function onLanding(){
  const g=await enter(55),j=g.play;
  g.tap(130,423);
  until(j,()=>j.trail.supportScene===55 && Math.abs(j.trail.x-g.origin-130)<1,"Mara did not get onto the clerk’s quay");
  g.wait(1);
  return g;
}
export function dive(g) {
  const j=g.play;
  g.tap(90,467);
  until(j,()=>j.wasm.actor_get(4)===7 && j.floorY>465,"The old passage below the landing stayed out of reach");
  j.walk(g.origin+130,470);
  until(j,()=>Math.abs(j.trail.x-g.origin-130)<1 && j.floorY>465,"Mara did not pass under the quay");
  g.wait(2);
}
export function climbOut(g){
  const j=g.play;
  j.walk(g.origin+205,423);
  until(j,()=>Math.abs(j.trail.x-g.origin-205)<1 && j.wasm.actor_get(4)<3,"The swimmer could not climb out");
  g.wait(.45);
}
