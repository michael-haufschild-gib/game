import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,by as atCut,dock,move as slide,take } from "../../../game/testing/gestures-fixture.mjs";
import { finish,readBoth,wing } from "./rehearsal.mjs";
import { openCurrent } from "./fixture.mjs";

test("Mara walks to both sides with Silvio’s lamp, can look before the brake and need never wind the other view again",async()=>{
  const play=await openCurrent(),near=atCut(play,46,755);
  take(near,2301);assert.equal(play.wasm.curtain_get(1),0);
  slide(near,2300,790,385);take(near,2301);
  const held=play.save();assert.equal(held.curtaincall.fields[1],1);
  const next=await freshJourney(held),far=atCut(next,47,23);
  take(far,2302);const s=next.curtaincall.snapshot(47);
  assert.ok(s.near<0 && s.far>7 && s.seen===3 && s.reel===1);
  assert.ok(next.floorY>480 && next.curtaincall.gate()===47*960+291);
});
test("the held turn knocks against the side until the handle is shipped; both workers pass the timber through the empty wing",async()=>{
  const play=await openCurrent(),g=readBoth(play);
  slide(g,2306,147,464);g.wait(2.4);
  assert.ok(play.wasm.curtain_get(10) && play.wasm.curtain_get(6)<.60);
  wing(g);finish(g,1);
  const next=await freshJourney(play.save());
  assert.ok(next.curtaincall.gate()===Infinity && next.wasm.curtain_get(9)===0);
});
test("one bearing tips under the carpenter’s hand, the supported cover survives a reopened handover",async()=>{
  const play=await openCurrent(),g=readBoth(play);
  dock(g,2307,2308);slide(g,2309,160,456);dock(g,2310,2311);g.wait(2);
  const falling=play.curtaincall.snapshot(47);
  assert.ok(falling.tip>.08 && !falling.ending && falling.bearings===1);
  g.wait(2);slide(g,2309,191,456);dock(g,2310,2311);g.wait(1.9);
  const next=await freshJourney(play.save()),after=atCut(next,47,241);after.wait(3);
  const s=next.curtaincall.snapshot(47);assert.deepEqual([s.ending,s.lid,s.witness],[2,191,0]);
});
test("an inherited Fraud entry leaves the absent crew testimony unclaimed and the original way back available",async()=>{
  const old=(await enter(49)).play.save();delete old.curtaincall;
  const p=await freshJourney(old);assert.equal(p.curtaincall.gate(),Infinity);
  atCut(p,47,224);const s=p.curtaincall.snapshot(47);
  assert.deepEqual([s.seen,s.pin,s.ending,s.witness],[0,0,0,0]);
});
