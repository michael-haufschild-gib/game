import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney, Gestures, physicalWalk } from "../testing/gestures-fixture.mjs";
import { crossWitnessFerry } from "../testing/ferry-rehearsal.mjs";

async function restored(scene, machine, actorX) {
  return new Gestures(await freshJourney({ version:1,started:true,scene,machine,actorX }), scene);
}
function board(g, x, y) {
  g.tap(x,y);
  g.wait(3.5);
  assert.equal(g.play.trail.supportScene,g.scene);
}

test("Mara and Silvio can call the ferry back and ride it in both directions by its painted ropes and helm",async()=>{
  const g=await restored(28,[2,0.19,1,0,0,0,1],735);
  const walkTo=(x)=>physicalWalk(g.play,x);
  crossWitnessFerry(g,-1,walkTo);
  crossWitnessFerry(g,1,walkTo);
  assert.equal(g.play.findings.has(28),true);
  assert.ok(g.play.trail.x>28*960+674);
});

test("resuming on the travelling ferry keeps both characters' contact, relative position and direction",async()=>{
  const g=await restored(28,[2,0.81,1,1,0,0,1],705);
  const boat=g.item(3);
  board(g,boat.x+19,boat.y-7);
  g.move(1,g.item(1).x,g.item(3).y-23);
  g.wait(.9);
  const native=g.play.wasm;
  const before=g.item(3).x;
  assert.ok(before<610 && before>445);
  assert.equal(native.guide_get(11),29);
  const saved=g.play.save();
  const play=await freshJourney(saved);
  assert.equal(play.trail.supportScene,28);
  assert.equal(play.wasm.guide_get(11),29);
  assert.ok(Math.abs(play.trail.x-saved.actorWorldX)<.1);
  assert.ok(Math.abs(play.guide.x-saved.guide.worldX)<.1);
  const continued=new Gestures(play,28);
  continued.wait(5);
  assert.ok(continued.item(3).x<before-60);
  assert.ok(play.trail.x<saved.actorWorldX-60 && play.guide.x<saved.guide.worldX-60);
});

test("the rent cage takes two standing passengers to the upper ticket ledge on its own hand rope",async()=>{
  const g=await restored(24,[1,1,1,0,1],613);
  board(g,685,g.play.snapshot().ride.y0);
  g.move(6,703,340);
  g.wait(.6);
  assert.equal(g.play.trail.supportScene,24);
  assert.equal(g.play.wasm.guide_get(11),25);
  assert.ok(Math.abs(g.play.trail.feet-363)<1);
  physicalWalk(g.play,g.origin+758);
  assert.equal(g.play.trail.supportScene,-1);
  assert.equal(g.play.trail.feet,363);
  board(g,685,g.play.snapshot().ride.y0);
  g.move(6,703,398);
  assert.ok(g.play.trail.feet>416);
  assert.ok(g.play.findings.has(24));
});

test("the secured timber flat carries Mara over the slot, then slides back under the standing brace",async()=>{
  const g=await restored(47,[3,0,1,507,0.65,0.98,1],470);
  board(g,523,g.play.snapshot().ride.y0);
  g.move(3,635,g.item(3).y);
  g.wait(.4);
  assert.equal(g.play.trail.supportScene,47);
  assert.ok(g.play.trail.x-g.origin>594);
  physicalWalk(g.play,g.origin+688);
  assert.equal(g.play.trail.supportScene,-1);
  board(g,653,g.play.snapshot().ride.y0);
  g.move(3,507,g.item(3).y);
  assert.ok(g.play.trail.x-g.origin<549);
  physicalWalk(g.play,g.origin+466);
  assert.equal(g.play.trail.supportScene,-1);
  assert.ok(g.play.findings.has(47));
});

test("a later V1 chamber still buys a physical return trip even though the old save omitted its ferry",async()=>{
  const g=await restored(47,[3,0,1,635,0.65,0.98,1],461);
  const w=g.play.wasm;
  g.play.rooms.select(28);
  assert.equal(w.meter(3),0,"Migration keeps the unwritten machine available for inspection.");
  assert.equal(w.prop(8,6),1);
  const ferry=new Gestures(g.play,28);
  crossWitnessFerry(ferry,-1,x=>physicalWalk(g.play,x));
  assert.equal(ferry.play.findings.has(28),true);
  assert.equal(ferry.play.rooms.retainedMeter(28,3),1);
});
