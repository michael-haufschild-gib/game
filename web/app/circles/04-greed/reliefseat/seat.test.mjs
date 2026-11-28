import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,by as atSeat,dock,take as press,move as slide } from "../../../game/testing/gestures-fixture.mjs";
import { seeBoth,supportSeat } from "./rehearsal.mjs";
import { raiseRentWheel } from "./fixture.mjs";

test("the clerk lends his real stool before the wall tag is exposed, and Lena regains the standing rail when it slips",async()=>{
  const play=await raiseRentWheel(),g=atSeat(play,24,932);
  dock(g,2100,2111);dock(g,2118,2119);press(g,2112);
  g.wait(4.6);
  const slipping=play.reliefseat.snapshot(24);
  assert.ok(slipping.stool && slipping.slip>5 && !slipping.tag);
  assert.equal(slipping.returned,0);
  g.wait(3);slide(g,2118,888,399);
  const after=play.reliefseat.snapshot(24);
  assert.equal(after.stool,0);
  assert.equal(after.lenaX,942);
  assert.equal(play.reliefseat.gate(),25*960+55);
});
test("the widow’s paid charge and blank stub arrive through direct handling on the two actual sides of the rack",async()=>{
  const play=await raiseRentWheel(),g=seeBoth(play);
  assert.equal(play.reliefseat.gate(),25*960+55);
  slide(g,2109,807,338);press(g,2112);
  g.wait(4.4);const moving=play.reliefseat.snapshot(24);
  assert.ok(moving.angle>.04 && moving.slip>4);
  g.wait(4.5);assert.equal(play.wasm.seat_get(33),0);
  dock(g,2110,2113);press(g,2112);g.wait(7.6);
  assert.equal(play.wasm.seat_get(20),1);
  const again=await freshJourney(play.save());atSeat(again,25,41);
  assert.equal(again.reliefseat.gate(),Infinity);
  assert.ok(again.findings.has(24) && !again.findings.has(25));
});
test("the lower bay takes the bare board, Lena advances her stiff knee and the reopened crossing returns the stick to Irene",async()=>{
  const play=await raiseRentWheel(),g=seeBoth(play);
  supportSeat(g,2);press(g,2112);g.wait(3.8);
  const before=play.reliefseat.snapshot(24);
  assert.ok(before.sit>.9 && !before.ending && !before.returned);
  const next=await freshJourney(play.save()),r=atSeat(next,24,921);
  r.wait(5);
  const after=next.reliefseat.snapshot(24);
  assert.equal(after.ending,2);
  assert.ok(after.returned && Math.abs(after.ireneX-after.lenaX)<19);
  assert.match(next.narrative,/stick back|checking the ledger|washing basket/u);
});
test("an old journey can use its existing crossing without claiming a second relief seat or a returned walking stick",async()=>{
  const old=(await enter(27)).play.save();
  delete old.reliefseat;
  const p=await freshJourney(old);
  assert.equal(p.reliefseat.gate(),Infinity);
  assert.deepEqual([p.wasm.seat_get(8),p.wasm.seat_get(20),p.wasm.seat_get(33)],[0,0,0]);
});
