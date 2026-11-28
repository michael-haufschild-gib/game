import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../testing/gestures-fixture.mjs";
import { swimHand } from "../../cast/company/gait/swimming.js";
import { bodyPose } from "../../cast/company/gait.js";

const dt=1/60,origin=28*960,still={distance:0,moving:0};

function swimmerAt(j,guide) {
  const get=guide?j.wasm.guide_get:j.wasm.actor_get;
  const state={actorWorldX:get(0),floorY:get(1),facing:get(5),
    locomotion:guide?j.guide.locomotion():j.trail.locomotion()};
  return [false,true].map(far=>{
    const [x,y]=swimHand(state,bodyPose(state,still),far);
    return [state.actorWorldX+x*state.facing,state.floorY+y+3];
  });
}
function measureHands(j){
  const wet=j.wet,touch=wet.touch.bind(wet),hits=[0,0],wrists=[new Set(),new Set()];
  wet.touch=(x,y,force,level)=>{
    const person=Number(x-origin>540),pins=swimmerAt(j,person===1);
    const hand=pins.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<.01);
    assert.ok(hand>=0,"the compression must enter at a presently painted wrist");
    if(touch(x,y,force,level)){hits[person]++;wrists[person].add(hand);}
  };
  return {hits,wrists};
}
test("two travelling swimmers press their own patches of water with their actual hands and can rest without stirring them",async()=>{
  const {play:j}=await enter(28),w=j.wasm;
  w.surface_reset();w.surface_follow(origin+480);
  w.actor_reset(origin+456,origin+900);w.guide_reset(origin+607,origin+900);
  const {hits,wrists}=measureHands(j);
  for(let tick=0;tick<60;tick++){
    w.actor_tick(dt);w.guide_step(dt,origin+607,422,origin+900);
    j.wet.wake(j);w.surface_tick(dt);
  }
  assert.deepEqual(hits,[0,0]);
  assert.equal(w.surface_height(origin+456),0);
  let west=0,east=0;
  for(let tick=0;tick<260;tick++){
    const outward=Math.floor(tick/65)%2===0;
    w.actor_go(origin+(outward?485:445),422,0);
    w.actor_tick(dt);w.guide_step(dt,origin+(outward?640:582),422,origin+900);
    j.wet.wake(j);w.surface_tick(dt);
    west=Math.max(west,Math.abs(w.surface_height_at(origin+466,7)));
    east=Math.max(east,Math.abs(w.surface_height_at(origin+623,7)));
  }
  assert.ok(w.actor_get(0)<origin+480 && w.guide_get(0)<origin+630);
  assert.ok(hits.every(n=>n>15) && wrists.every(s=>s.size===2),JSON.stringify(hits));
  assert.ok(west>.1 && east>.1,`both bodies must drive the native surface, got ${west} and ${east}`);
});
