import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
export function seeHands(j) {
  const g=new Gestures(j,40),w=j.wasm;
  const items=new Map(j.snapshot().props.map(p=>[p.kind,p.id]));
  physicalWalk(j,40*960+798);
  const cheek=items.get(2000);
  g.grip(cheek);g.wait(3);
  assert.equal(w.peep_get(2),1,"Mara must have seen the first empty walk from the actual shoe print");
  g.tap(888,391);
  assert.ok(g.settle(cheek),"Mara must walk the leather rest along its rail");
  assert.equal(w.peep_get(2),2,"two hands must clear the front upright while Mara is at the cheek rest");
  return {g,items};
}
export function workPromptBox(j) {
  if(!j.wasm.peep_get || j.peepshow.prior || j.wasm.peep_get(3)===4)return;
  const {g,items}=seeHands(j);
  g.dock(items.get(2001),items.get(2003));
  physicalWalk(j,40*960+932);
  for(let i=0;i<1400 && j.wasm.peep_get(3)!==4;i++)j.tick(1/60);
  assert.equal(j.wasm.peep_get(3),4,"the prompter has to sound his own glass before going to the book");
}
