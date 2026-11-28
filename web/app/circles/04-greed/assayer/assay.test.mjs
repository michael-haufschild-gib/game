import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { assayWork } from "./work.js";
import { bench,twoSpecimens } from "./rehearsal.mjs";

function cord(side){
  const [x,y]=side.tip;
  return Math.hypot(x-side.lead,y-4-side.pinY)+2*(side.shuttle[1]-side.pinY);
}

test("the two forks pass different loads to Lisetta's wrists and the apprentice loop survives her return",async()=>{
  const {g,dry,brass,both}=await twoSpecimens();
  const [empty,first,loaded]=[dry,brass,both].map(assayWork);
  assert.ok(first.light.seated && !first.heavy.seated);
  assert.ok(first.light.tip[1]<first.light.line && loaded.heavy.tip[1]>loaded.heavy.line+29);
  assert.deepEqual(first.rightHand,empty.rightHand);
  assert.ok(loaded.rightHand[1]<empty.rightHand[1]-24 && loaded.dip>3.2);
  assert.ok(Math.abs(cord(loaded.heavy)-cord(empty.heavy))<.001);
  assert.deepEqual(loaded.cuff,loaded.leftHand);
  g.move(2,570,381);g.wait(2.2);
  const offered=assayWork(bench(g.play));
  assert.ok(offered.open>.99 && !offered.witnessed);
  const resumed=await freshJourney(g.play.save());
  assert.equal(assayWork(bench(resumed)).witnessed,false);
  g.proof(3);
  const returned=await freshJourney(g.play.save());
  physicalWalk(returned,23*960+50);physicalWalk(returned,22*960+505);
  const kept=assayWork(bench(returned));
  assert.equal(kept.witnessed,true);
  assert.deepEqual(kept.cuff,kept.peg);
  assert.ok(Math.hypot(kept.leftHand[0]-kept.cuff[0],kept.leftHand[1]-kept.cuff[1])>12);
  assert.ok(kept.heavy.tip[1]>kept.heavy.line+29);
});

test("a wrong pan and a legacy crossing give the mould maker no receipt to act on",async()=>{
  const g=await enter(22);
  g.move(0,575,367);
  const missed=assayWork(bench(g.play));
  assert.ok(!missed.light.seated && !missed.heavy.seated);
  assert.equal(missed.open,0);
  const older=await enter(23);
  physicalWalk(older.play,22*960+505);
  const local=assayWork(bench(older.play));
  assert.ok(!local.witnessed && !local.light.seated);
  assert.deepEqual(local.cuff,local.leftHand);
});
