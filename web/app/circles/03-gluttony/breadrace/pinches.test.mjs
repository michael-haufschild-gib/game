import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { parcelPose } from "./pocket.js";

test("the false label speaks at Mara's fingers and the dry pinch travels across the kitchen seam on her apron",async()=>{
  const g=await enter(15);
  g.grip(8);
  assert.equal(g.play.snapshot().breadrace.pocket,0);
  assert.doesNotMatch(g.play.narrative,/Something hard ticks/u);
  g.settle(8);
  assert.match(g.play.narrative,/CHAFF.*hard ticks/u);
  assert.deepEqual([g.play.snapshot().breadrace.sample,g.play.snapshot().millPinch],[0,3]);
  physicalWalk(g.play,14*960+774);
  const rain=g.play.snapshot();
  assert.equal(rain.scene,14);
  assert.deepEqual(parcelPose(rain,{hip:[7,-40]}),{kind:3,at:[12,-41.5]});
  const resumed=await freshJourney(g.play.save());
  assert.equal(resumed.snapshot().millPinch,3);
  physicalWalk(resumed,15*960+460);
  const work=new Gestures(resumed,15);
  work.grip(10);
  assert.equal(resumed.snapshot().breadrace.sample,0);
  work.settle(10);
  assert.match(resumed.narrative,/hard white corners/u);
  assert.deepEqual([resumed.snapshot().breadrace.sample,resumed.snapshot().millPinch],[3,0]);
  work.wait(2);work.inspect(10);
  assert.match(resumed.narrative,/bottom.*small/u);
});

test("an occupied feeder keeps its first sack and its real knot decides what the miller hears",async()=>{
  const g=await enter(15);
  g.dock(2,13);
  assert.match(g.play.narrative,/one stitch.*No rattle/u);
  g.dock(3,13);
  assert.match(g.play.narrative,/already a load/u);
  assert.equal(g.play.snapshot().breadrace.feeding,false);
  g.move(2,294,400);g.dock(3,13);
  assert.match(g.play.narrative,/still tied/u);
  g.inspect(7);
  assert.match(g.play.narrative,/hollow skins rattle/u);
  assert.ok(g.play.snapshot().breadrace.feeding && g.play.snapshot().breadrace.pocket===0);
});
