import test from "node:test";
import assert from "node:assert/strict";
import { enter,freshJourney,Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";

function prepare(g){
  g.move(0,293,370);g.move(1,579,386);g.move(2,566,397);
}
function workGuide(g) {
  prepare(g);g.inspect(8);
  for(let i=0;i<720 && !g.play.wasm.meter(11);i++)g.play.tick(1/60);
  assert.equal(g.play.wasm.meter(11),1,"The guide's shoes must reach the west heel");
  g.move(4,618,357);
  assert.equal(g.play.wasm.meter(7),1);
  assert.equal(g.play.wasm.meter(12),0);
}
test("the guide bears the heel, the loaded wheels cross the joint, and a saved crossing resumes under Mara's feet",async()=>{
  const g=await enter(27);
  workGuide(g);
  g.move(1,645,386);
  assert.ok(g.item(1).x>630 && g.play.trail.supportScene===27);
  const checkpoint=g.play.save(),x=g.play.trail.x,y=g.play.trail.feet;
  const saved=await freshJourney(checkpoint);
  const r=new Gestures(saved,27);
  assert.equal(saved.trail.supportScene,27);
  assert.ok(Math.abs(saved.trail.x-x)<0.1 && Math.abs(saved.trail.feet-y)<0.25);
  assert.ok(Math.abs(r.item(1).x-645)<1);
  r.move(1,729,386);r.move(3,748,373);
  assert.equal(r.item(10).state,2,"The actual bearing must be in the carter's wheel");
  r.move(5,716,350);r.proof(6);
  r.move(1,360,382);assert.ok(r.item(1).x<363);
  physicalWalk(saved,27*960+720);
  r.move(1,724,388);assert.ok(r.item(1).x>721);
  assert.equal(r.item(10).state,2);
});
test("a v1 traveller comes back from the ferry without a fictional casting return",async()=>{
  const ferry=await enter(28);
  const j=ferry.play;
  physicalWalk(j,27*960+531);
  assert.equal(j.trail.supportScene,27);
  assert.equal(j.wasm.meter(7),1);
  assert.equal(j.wasm.meter(12),0);
  assert.equal(j.wasm.prop(10,4),0);
});
