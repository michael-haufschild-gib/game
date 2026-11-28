import assert from "node:assert/strict";
import test from "node:test";
import { propName } from "../../game/journey/machine.js";
import { enter } from "../../game/testing/gestures-fixture.mjs";

test("on the usher the finger and elbow belong to the puppet, and the two shadows can miss independently",async()=>{
  const g=await enter(5);
  g.move(3,365,312);
  assert.match(g.play.narrative,/brown paint/);
  assert.equal(propName(g.item(5)),"Finger eye");
  assert.equal(propName(g.item(6)),"Elbow eye");
  g.dock(1,5);
  assert.match(g.play.narrative,/through the finger eye/);
  g.move(0,531.7,323.7);
  assert.match(g.play.narrative,/reaches the bright brass latch/);
  assert.match(g.play.narrative,/left of the broken stair/);
  assert.equal(g.item(4).interactive,false);
  g.move(2,516,404);
  assert.match(g.play.narrative,/fills the missing tread/);
  g.proof(4);
});
test("the returning bench and sump report their own physical fittings at first touch",async()=>{
  const g=await enter(6),well=await enter(4);
  assert.deepEqual([4,5,7].map(i=>propName(g.item(i))),["Cork float","Feed valve","Weight eye"]);
  assert.deepEqual([7,8].map(i=>propName(well.item(i))),["Upper intake","Lower intake"]);
  g.move(5,363,350);
  g.wait(2);
  assert.ok(g.play.wasm.meter(1)>.1,"the identified feed still raises water in the pin well");
});
