import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, Gestures, physicalWalk } from "../../game/testing/gestures-fixture.mjs";

const DATUM = 368.7;
function returnTo(play, scene) {
  physicalWalk(play, scene * 960 + 251);
  return new Gestures(play, scene);
}
function openGate(lock) {
  lock.move(0,367.5,371);
  lock.move(1,491,350);
  lock.wait(5);
  lock.move(2,582,349);
  lock.move(0,415,371);
  lock.wait(4);
  lock.proof(6);
}
function exposeCord(knot) {
  knot.dock(0,5);
  knot.dock(1,3);
  knot.move(2,707,380);
  knot.wait(4);
  knot.dock(8,9);
  knot.proof(6);
}
function setWitnessLight(witness) {
  witness.dock(3,5);
  witness.move(0,406.5,380);
  witness.move(1,472,369.5);
  witness.wait(4);
  witness.move(2,378,371);
}
async function wrongRubbing() {
  const lock = await enter(32);
  lock.dock(7,3);
  assert.ok(Math.abs(lock.play.save().deposition[1]-DATUM)>20);
  openGate(lock);
  const knot = returnTo(lock.play,33);
  exposeCord(knot);
  const witness = returnTo(lock.play,34);
  setWitnessLight(witness);
  witness.dock(8,9);
  const record = witness.play.save();
  assert.equal(record.deposition[0],2);
  assert.ok(Math.abs(record.deposition[2]-DATUM)>4);
  assert.equal(witness.item(4).interactive,false,"A well-lit false registration stays unreadable.");
  return record;
}

test("the same misregistered oilskin can be taken off the gauge after a reload, re-marked upstream and filed with Ada",async()=>{
  const wrong=await wrongRubbing();
  const play=await freshJourney(wrong);
  const pin=new Gestures(play,34);
  assert.deepEqual(play.save().deposition,wrong.deposition);
  pin.move(8,565,387);
  assert.equal(play.save().deposition[0],1);
  const gate=returnTo(play,32);
  gate.dock(7,3);
  const wet=play.save().deposition;
  assert.ok(Math.abs(wet[1]-DATUM)<1);
  assert.equal(wet[2],-1,"The new wet fold must erase the old print.");
  const knots=returnTo(play,33);
  knots.dock(8,9);
  const witness=returnTo(play,34);
  witness.dock(8,9);
  witness.proof(4);
  const filed=await freshJourney(play.save());
  assert.equal(filed.save().deposition[0],3);
  assert.equal(new Gestures(filed,34).item(8).visible,false);
  assert.equal(returnTo(filed,32).item(7).visible,false,"Filing the sheet removes it from Mara’s belt on a revisit.");
});
