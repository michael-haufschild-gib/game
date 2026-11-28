import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney,Gestures,physicalWalk,dock,id as part } from "../../../game/testing/gestures-fixture.mjs";
import { beforePour,olderShift,twoMeasures } from "./fixture.mjs";
test("Mara can take her hand off the cup while the actual serving heel falls, and Vica receives it after a page reopen",async()=>{
  const g=await beforePour(2800);twoMeasures(g);
  const after=await freshJourney(g.play.save());
  assert.equal(after.wasm.hungry_read(4),1);
  assert.equal(after.wasm.hungry_read(5),0);
  const b=new Gestures(after,16);dock(b,2800,2805);
  assert.equal(after.wasm.hungry_read(15),1);
  assert.equal(after.findings.has(16),true);
});
test("dry bread soaks up a real measure; the two workers keep their second arrangement on returning to the storm",async()=>{
  const g=await olderShift(2801),p=g.play;
  const prior=p.supper.save(),family=p.drama.household.save();
  assert.equal(p.wasm.hungry_read(5),1);
  dock(g,2801,2806);physicalWalk(p,18*960+93);
  g.wait(1.3);const sharing=p.wasm.hungry_read(17);assert.ok(sharing>0&&sharing<1);
  const back=await freshJourney(p.save());
  assert.equal(back.wasm.hungry_read(17),sharing);
  assert.equal(back.wasm.hungry_read(15),2);
  assert.deepEqual(p.supper.save(),prior);assert.deepEqual(p.drama.household.save(),family);
});
test("water in the countercup and a spoon set down empty leave both women with the dry heel",async()=>{
  const g=await beforePour(0);twoMeasures(g);const f=g.play.wasm.hungry_read;
  assert.ok(f(13)>=2);assert.equal(f(4)+f(5),0);
  const before=f(10);dock(g,2803,2804);g.wait(1);assert.equal(f(10),before);
  g.dock(part(g,2803),9);dock(g,2803,2804);g.wait(1.1);
  assert.equal(f(13),before-f(11)-f(12)+1);
  assert.equal(f(15),0);
});
