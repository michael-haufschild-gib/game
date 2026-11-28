import assert from "node:assert/strict";
import { enter,Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
export async function carpenter(){
  const g=await enter(3);
  g.dock(1,5);g.dock(0,6);g.move(2,532,406);g.move(3,398,364);g.proof(4);
  return g.play;
}
export function cordId(g){
  const tip=g.play.snapshot().props.find(p=>p.kind===1700);
  assert.ok(tip,"Mara must be standing in the lower carpenter’s apron");return tip.id;
}
export function passUndercroft(play){
  physicalWalk(play,3*960+888);
  const g=new Gestures(play,3),id=cordId(g),w=play.wasm;
  assert.ok(play.trail.feet>487,"The measured iron is below the seats.");
  assert.equal(w.actor_get(9),0);
  g.move(id,896,469);g.move(id,934,451);g.wait(.6);
  assert.ok(w.understudy_read(9),"The cord never took both lower corners.");
}
export function rollMeasuredBench(j){
  physicalWalk(j,6*960+293);
  const g=new Gestures(j,6);
  g.move(5,363,350);g.wait(2);
  g.move(0,440,373);g.inspect(1);g.dock(4,1);g.wait(2);
  g.move(0,697,373);g.dock(2,8);g.wait(2);g.move(0,697,373);
  assert.equal(j.wasm.understudy_read(3),0);
  assert.ok(j.wasm.understudy_read(10)>.95,"The same bench must actually draw the new edge.");
  g.proof(6);g.wait(.15);
}
