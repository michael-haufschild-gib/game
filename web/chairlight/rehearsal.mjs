import assert from "node:assert/strict";
import { Gestures,enter } from "../play/gestures-fixture.mjs";
export function fixture(g,k){
  const found=g.play.snapshot().props.find(p=>p.kind===k);
  assert.ok(found,"Missing chair fitting "+k);return found.id;
}
export function readChair(j,west=true){
  const g=new Gestures(j,38),w=j.wasm;
  if(w.chair_read(0)>=3)return g;
  g.wait(7);
  g.inspect(fixture(g,3002));assert.ok(w.chair_read(1)&1,"the seat must hide the lower hand");
  g.inspect(fixture(g,west?3000:3001));g.inspect(fixture(g,3003));
  assert.ok(w.chair_read(1)&2,"Mara reaches the opposite bearing on the lower walk");
  assert.ok(j.trail.feet>480&&w.guide_get(1)===423);
  return g;
}
export function workWitnessChair(j,west=true){
  if(!j.wasm.chair_read||j.chairlight.prior||j.wasm.chair_read(0)>=3)return;
  const g=readChair(j,west);
  g.inspect(fixture(g,west?3001:3000));g.inspect(fixture(g,3004));g.wait(7);
  assert.equal(j.wasm.chair_read(0),3,"the clerk takes the cushion after Silvio has left");
}
export async function firstSeat(){
  const g=await enter(38);
  g.move(1,503,365);g.move(0,339,365);g.move(2,531,395);g.proof(3);
  g.dock(10,11);g.wait(7);
  return g;
}
