import assert from "node:assert/strict";
import test from "node:test";
import { Gestures,enter,freshJourney,physicalWalk,anyId as fixture } from "../../../game/testing/gestures-fixture.mjs";
import { firstSeat,readChair,workWitnessChair } from "./rehearsal.mjs";
import { chairTestimony } from "./testimony.js";

test("Mara returns across either occupied stair with her own low bearing and Silvio still upstairs",async()=>{
  for(const west of [true,false]){
    const g=await firstSeat(),j=g.play,w=j.wasm;
    assert.equal(w.chair_read(18),0);assert.equal(w.chair_read(11),1);
    readChair(j,west);const lower=await freshJourney(j.save());
    assert.ok(lower.trail.feet>480);assert.ok(lower.wasm.guide_get(1)===423);
    const after=new Gestures(lower,38);after.wait(.3);
    assert.equal(lower.wasm.chair_read(12),1);assert.equal(lower.wasm.chair_read(1),3);
    after.inspect(fixture(after,west?3001:3000));after.inspect(fixture(after,3004));after.wait(7);
    assert.equal(lower.wasm.chair_read(0),3);assert.ok(lower.wasm.chair_read(3)>6.8);
    physicalWalk(lower,38*960+925);
  }
});
test("a historical witness may walk back to the chair without acquiring a memory or a new eastward lock",async()=>{
  const later=await enter(42),j=later.play;
  assert.equal(j.chairlight.gate(),Infinity);assert.equal(j.wasm.chair_read(1),0);
  const original={scene:41,beats:[[{role:"silvio",line:"I rang."}]]};
  assert.equal(chairTestimony(original,j.wasm),original);
  const desk=await firstSeat();workWitnessChair(desk.play);
  const newer=chairTestimony(original,desk.play.wasm);
  assert.equal(newer.beats[0][0].role,"silvio");assert.match(newer.beats[0][0].line,/I rang.*Half a step/);
});
test("after the burnt book a returning clerk can leave the lower hand visible to the next official witness",async()=>{
  const j=(await enter(42)).play;
  physicalWalk(j,38*960+369);
  const g=new Gestures(j,38),w=j.wasm;
  g.move(1,503,365);g.move(0,339,365);g.move(2,531,395);g.inspect(3);
  g.wait(7);readChair(j);g.inspect(fixture(g,3001));g.inspect(fixture(g,3004));g.wait(7);
  const keeper=fixture(g,3005);
  assert.ok(g.item(keeper).interactive);g.move(keeper,680,403);physicalWalk(j,38*960+488);
  g.wait(1.8);
  assert.equal(w.chair_read(0),4);assert.ok(w.chair_read(3)>6.8);
  assert.ok(w.chair_read(18)&&w.chair_read(12));
  const restored=await freshJourney(j.save());restored.tick(.05);
  assert.ok(restored.wasm.chair_read(18));assert.equal(restored.wasm.chair_read(6),1);
});
