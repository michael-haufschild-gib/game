import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { costumePoint,recital } from "./recital.js";

function read(room,time,reducedMotion=false){
  const score=recital({...room,time,reducedMotion});
  return {finger:costumePoint(.59,.757,score),page:score.turn};
}
function air(room){
  return {soot:Array.from(room.chapelAir.field),light:Array.from(room.chapelAir.transmission)};
}

test("reopening mid-line restores the reader's finger to the slip while the moving soot and attenuated shaft resume",async()=>{
  const g=await enter(36);
  const banked=air(g.play.snapshot());
  g.move(0,603,217);g.wait(.5);
  g.play.presentation={time:2.16,reducedMotion:false};
  const before=g.play.snapshot(),cloud=air(before);
  assert.notDeepEqual(cloud.soot,banked.soot);
  assert.notDeepEqual(cloud.light,banked.light);
  const returned=await freshJourney(g.play.save()),room=returned.snapshot();
  assert.deepEqual(air(room),cloud);
  assert.deepEqual(read(room,0),read(before,2.16));
  const next=read(room,.22);
  assert.ok(next.finger[0]>read(room,0).finger[0]+.2);
  assert.ok(Math.abs(next.page-read(before,2.38).page)<1e-9);
  returned.tick(1/30);g.play.tick(1/30);
  const continued=air(returned.snapshot());
  assert.notDeepEqual(continued.soot,cloud.soot);
  assert.deepEqual(continued,air(g.play.snapshot()));
});

test("reduced motion holds the finger on the same place when reopened; older journeys acquire a chapel record only after visiting it",async()=>{
  const old=await enter(35);
  assert.equal(Object.hasOwn(old.play.save(),"chapelPerformance"),false);
  const unrelated=await freshJourney(old.play.save());
  assert.equal(Object.hasOwn(unrelated.save(),"chapelPerformance"),false);
  const g=await enter(36),record=g.play.save();
  delete record.chapelPerformance;
  const chapel=await freshJourney(record);
  chapel.presentation={time:3.8,reducedMotion:true};
  const still=read(chapel.snapshot(),3.8,true);
  const reopened=await freshJourney(chapel.save());
  assert.deepEqual(read(reopened.snapshot(),0,true),still);
  assert.deepEqual(read(reopened.snapshot(),3,true),still);
  assert.notDeepEqual(read(reopened.snapshot(),3),still);
});
