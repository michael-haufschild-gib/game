import assert from "node:assert/strict";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { by,dock,id,move,take } from "../paytube/rehearsal.mjs";
import { head,help,divide,castOff } from "../ashwood/rehearsal.mjs";
export async function atShelter(){
  const {play}=await enter(49);
  const west=by(play,45,862);take(west,4000);
  assert.equal(play.wasm.truckle_read(0),1,"Rocco brought the visitor’s hand to the bedpost");
  return play;
}
export function stopPost(play,x){
  const west=by(play,45,865);
  const prop=west.item(id(west,4001));
  move(west,4001,x,prop.y);west.wait(4.8);
}
export function reachHatch(play){
  stopPost(play,914);
  assert.equal(play.wasm.truckle_read(4),1,"The front wheels paused and Rocco stepped down");
  stopPost(play,934);
  assert.equal(play.wasm.truckle_read(18),1,"The caster sockets held the bed at the hatch");
}
export function drawLine(play,quiet){
  const east=by(play,46,34);
  move(east,4003,quiet?62:18,382);east.wait(4.3);
  assert.equal(play.wasm.truckle_read(18),quiet?2:1);
}
export function settleBed(play,route){
  const g=by(play,route===1?45:46,route===1?908:42);
  dock(g,4005,4006);
  assert.equal(play.wasm.truckle_read(8),route);
  g.wait(5);
}
export async function keepWatch(play,route,passenger){
  head(play);help(play,1);help(play,2);
  divide(play,passenger===1?.24:.76);castOff(play);
  assert.equal(play.wasm.ashwood_read(9),passenger);
  const west=by(play,45,944);take(west,4007);west.wait(.27);
  assert.equal(play.wasm.truckle_read(11),1);
  const saved=play.save(),p=await freshJourney(saved);
  assert.equal(p.wasm.truckle_read(8),route);
  const window=by(p,49,194);window.wait(3.2);
  const room=p.snapshot();
  assert.equal(room.truckle.route,route);assert.equal(room.ashwood.passenger,passenger);
  return p;
}
