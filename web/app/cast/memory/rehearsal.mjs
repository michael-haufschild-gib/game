import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../game/testing/gestures-fixture.mjs";

export function meet(play) {
  const {origin,drama}=play.snapshot();
  const mark=drama.marks[0];
  const n=drama.performed;
  play.down(origin+mark.x,mark.y,7);play.up(origin+mark.x,mark.y);
  for(let i=0;i<1800 && play.drama.exchange;i++)play.tick(1/60);
  assert.equal(play.snapshot().drama.performed,n+1,"the next object must actually pass from hand to hand");
}

export async function atTheModel() {
  const g=await enter(45);
  g.dock(0,5);
  g.move(1,403,384);
  physicalWalk(g.play,g.origin+536);
  g.wait(1);
  return g;
}

export async function atTheSquare() {
  const g=await enter(63);
  meet(g.play);meet(g.play);
  physicalWalk(g.play,g.origin+853);
  return g;
}
