import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { shoreSite } from "../../../game/journey/shore.js";
import { carpenter,cordId,passUndercroft,rollMeasuredBench } from "./rehearsal.mjs";
const front=3*960;
function lower(j){
  physicalWalk(j,front+893);
  assert.equal(j.wasm.actor_get(4),8);
  assert.equal(shoreSite(j,front+893,490),null);
  return new Gestures(j,3);
}
test("the blocked stair leaves Mara among the real supports; a brass head fits but cannot earn the extra place",async()=>{
  const j=await carpenter(),g=lower(j),id=cordId(g),w=j.wasm;
  g.move(id,877,435);g.move(id,934,451);g.wait(.75);
  assert.equal(w.understudy_read(1),1);assert.equal(w.understudy_read(9),0);
  j.walk(4*960+242,422);g.wait(5);
  assert.ok(j.trail.x<=4*960+28.1);
  const back=await freshJourney(j.save());
  assert.equal(back.wasm.understudy_read(0),1);
  assert.equal(back.trail.gate,4*960+28);
  passUndercroft(back);physicalWalk(back,4*960+72);
  assert.ok(back.trail.feet<440);
  physicalWalk(back,front+899);
  assert.ok(back.trail.feet>488);
  assert.equal(back.wasm.understudy_read(9),1);
});
test("an old player already working at the gauge can go on, then return to measure what their old plan never recorded",async()=>{
  const sump=await enter(4);
  sump.dock(0,8);
  const data=sump.play.save();delete data.understudy;
  const old=await freshJourney(data);
  assert.ok(old.trail.gate>4*960+300);
  assert.equal(old.wasm.understudy_read(9),0);
  passUndercroft(old);
  const saved=await freshJourney(old.save());
  assert.equal(saved.wasm.understudy_read(9),1);
  assert.equal(saved.wasm.understudy_read(3),0);
  physicalWalk(saved,4*960+420);
  assert.equal(saved.wasm.prop(8,4),2,"The cleared lower intake at the gauge must stay clear.");
});
test("rolling the actual final bench pays out the cord; the new row and the child's choice stay in their places on return",async()=>{
  const g=await enter(6),j=g.play;
  passUndercroft(j);rollMeasuredBench(j);
  assert.equal(j.snapshot().understudy.traced,true);
  for(let i=0;i<4;i++){
    const options=j.snapshot().drama.marks;
    const mark=i===2?options[1]:options[0];
    assert.ok(mark,"The child and the usher should still own their orchestra.");
    const x=6*960+mark.x;j.down(x,mark.y,8);j.up(x,mark.y);
    for(let t=0;t<2000&&j.drama.exchange;t++)j.tick(1/60);
  }
  physicalWalk(j,front+900);const restored=await freshJourney(j.save());
  assert.equal(restored.snapshot().understudy.traced,true);
  physicalWalk(restored,6*960+844);
  const seen=restored.snapshot();
  assert.equal(seen.understudy.bench,1);
  assert.equal(seen.drama.choices[2],1);
});
