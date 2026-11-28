import assert from "node:assert/strict";
import test from "node:test";
import { braceEnds } from "./apparatus/carpenter-layout.js";
import { enter } from "../../game/testing/gestures-fixture.mjs";

function stroke(g,id,shoe,tipAligned) {
  const p=g.item(id),s=g.item(shoe);
  const [heel,tip]=braceEnds(p);
  const offset=tip.map((v,i)=>(v-heel[i])*.72);
  const start=heel.map((v,i)=>v+offset[i]);
  const dest=[s.x,s.y].map((v,i)=>v+(tipAligned?offset[i]:0));
  g.play.down(g.origin+start[0],start[1],12);
  assert.equal(g.play.input.selected,id);
  g.play.move(g.origin+(start[0]+dest[0])*.5,(start[1]+dest[1])*.5);
  g.play.up(g.origin+dest[0],dest[1]);
  assert.ok(g.settle(id),"Mara must actually carry and seat the timber");
  return braceEnds(g.item(id))[0];
}
test("one stroke can offer the mortise with a thumb on a high shaft, or align the visible pin with a thumb off the socket",async()=>{
  const g=await enter(3);
  const outer=g.item(5),inner=g.item(6);
  assert.deepEqual(stroke(g,1,5,false),[outer.x,outer.y]);
  assert.deepEqual(stroke(g,0,6,true),[inner.x,inner.y]);
  assert.deepEqual([g.play.wasm.save(0),g.play.wasm.save(1)],[2,1]);
  g.move(2,533,406);
  assert.ok(Math.abs(g.play.snapshot().seatShadowX)<.074,"the two actual pins now support a square flat");
});
