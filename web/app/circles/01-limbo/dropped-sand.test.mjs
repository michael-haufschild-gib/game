import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../game/testing/gestures-fixture.mjs";
test("a player can put the sack on the far dry boards, leave, and use the same bag at the original purchase",async()=>{
  const g=await enter(2);
  g.move(1,702,292);g.wait(1.3);
  assert.equal(g.item(1).x,702);
  assert.ok(Math.abs(g.item(1).y-410)<.5);
  const j=await freshJourney(g.play.save()),room=new Gestures(j,2);
  assert.equal(room.item(1).x,702);
  room.dock(1,2);room.wait(2.5);room.inspect(5);
  assert.equal(room.item(5).state,2);
  room.dock(0,3);room.wait(2);room.proof(6);
});
