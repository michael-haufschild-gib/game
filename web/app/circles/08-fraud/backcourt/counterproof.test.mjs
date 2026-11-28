import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,dock as join,move,take,by as walk } from "../../../game/testing/gestures-fixture.mjs";
import { bothMarks,pulled,send,wet } from "./rehearsal.mjs";
import { wrist } from "../../../cast/ensemble/movement.js";
import { readyRack } from "../apparatus/rack-rehearsal.mjs";
async function gallery(){
  const old=(await enter(53)).play.save();old.backcourt.prior=false;
  return freshJourney(old);
}
test("the signer crosses the actual upper gallery to take her neighbour's mark first, then both go downstairs",async()=>{
  const p=await gallery();
  const g=bothMarks(p,2402);g.wait(6);
  const s=p.backcourt.snapshot(53),recv=s.people.map(a=>Math.round(a[0]-53*960));
  assert.deepEqual(recv,[312,173]);assert.equal(s.signed,3);
  const restored=await freshJourney(p.save());
  assert.deepEqual(restored.backcourt.snapshot(53).people.map(a=>Math.round(a[0]-53*960)),recv);
  walk(restored,52,925);
  assert.ok(restored.floorY<345,"The original fold gives onto a gallery one body above the press return");
});
test("a player can read a dry failure, wash out a bad transverse trial, change direction and send a physical proof",async()=>{
  const p=await gallery(),g=bothMarks(p);
  move(g,2407,279,367);assert.equal(p.wasm.court_get(5),1);
  wet(g);move(g,2407,279,367);assert.equal(p.wasm.court_get(5),2);
  const smear=p.backcourt.snapshot(53).ink.pixels;
  pulled(g);
  const s=p.backcourt.snapshot(53);
  assert.ok(s.ink.pixels[5*32+24]>smear[5*32+24]+70,"The pressure mark must separate in the actual transferred ink");
  join(g,2408,2410);
  const held=p.save();
  for(const end of [1,2]) {
    const branch=await freshJourney(held);const op=walk(branch,53,219);
    send(op,end);assert.equal(branch.backcourt.gate(),Infinity);
    const reentered=await freshJourney(branch.save());
    assert.equal(reentered.backcourt.snapshot(53).destination,end);
  }
});
test("old runs past the gallery can still return to the two living signatories",async()=>{
  const old=(await enter(54)).play.save();
  delete old.backcourt;
  const p=await freshJourney(old);
  assert.equal(p.backcourt.gate(),Infinity);
  const g=bothMarks(p);pulled(g);send(g,2);
  assert.equal(p.backcourt.snapshot(53).destination,2);
});

test("the rack receives the travelling sheet and the girl puts it in Mara's purse using her own first copy",async()=>{
  const start=await enter(55);readyRack(start);
  const p=start.play,g=bothMarks(p);
  pulled(g);send(g,2);
  const press=walk(p,54,320);
  const onWire=p.backcourt.snapshot(54).clip;
  assert.ok(onWire.distance>0 && onWire.speed>0);
  const restored=await freshJourney(press.play.save());
  assert.ok(Math.abs(restored.backcourt.snapshot(54).clip.distance-onWire.distance)<.01);
  const rack=walk(restored,55,845);rack.wait(2.2);
  const child=restored.snapshot().drama.players.find(a=>a.role==="child"),hand=wrist(child.body,true);
  assert.ok(Math.hypot(hand.x-860,hand.y-378)<1,"her first copy must actually meet the nick on the delivered pull");
  assert.ok(Math.hypot(hand.x-child.touchX,hand.y-child.reachY)>20,"the other hand remains available for her longer story");
  assert.equal(restored.backcourt.inPocket(),false);
  take(rack,2412);
  assert.equal(restored.backcourt.inPocket(),true);
  assert.equal(rack.play.snapshot().props.find(o=>o.kind===2412).visible,false);
  assert.equal((await freshJourney(restored.save())).backcourt.inPocket(),true);
});
