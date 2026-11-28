import assert from "node:assert/strict";
import { enter } from "../../../game/testing/gestures-fixture.mjs";

export async function launch(){
  const g=await enter(34);
  g.dock(3,5);g.move(0,406.5,380);g.move(1,472,369.5);
  g.wait(4);g.move(2,378,371);g.dock(8,9);g.proof(4);
  perform(g,0);
  return g;
}
export function mark(g,beat){
  const m=g.play.snapshot().drama.marks.find(p=>p.id==="tune."+beat+".0");
  assert.ok(m,"The river lost its original dramatic action "+beat);
  return m;
}
export function perform(g,beat){
  const m=mark(g,beat);g.tap(m.x,m.y);
  for(let f=0;f<9000&&g.play.drama.book.get(34)?.length!==beat+1;f++)g.play.tick(1/60);
  assert.equal(g.play.drama.book.get(34)?.length,beat+1);
  return m;
}
