import assert from "node:assert/strict";
import { exposeBothBoards } from "../../circles/08-fraud/apparatus/boards-rehearsal.mjs";
import test from "node:test";
import { enter } from "./gestures-fixture.mjs";

test("a contact print leaves a drying edge and two opposed impressions reveal the matching repair", async () => {
  const backing=await enter(49);
  backing.dock(0,4);
  backing.move(1,436,385);
  backing.inspect(2);
  assert.equal(backing.play.snapshot().complete,false);
  backing.dock(0,5);
  backing.move(1,314,385);
  assert.equal(backing.item(2).interactive,false);
  backing.move(1,436,385);
  backing.proof(2);
  const repair=await enter(50);
  repair.move(0,505,364);
  repair.move(0,355,364);
  repair.move(0,569,364);
  repair.dock(1,5);
  repair.move(3,600,349);
  assert.equal(repair.item(4).interactive,false);
  repair.move(0,356,364);
  repair.dock(2,5);
  repair.move(3,600,378);
  repair.move(3,598,349);
  repair.proof(4);
});

test("a separated ink band and three registered holes establish independent material evidence", async () => {
  const ink=await enter(51);
  ink.move(0,432,369);
  ink.move(1,515,336);
  ink.wait(4);
  assert.equal(ink.item(3).interactive,false);
  ink.move(0,432,286);
  ink.move(0,432,336);
  ink.move(6,674,380);
  ink.wait(3);
  ink.dock(2,4);
  ink.proof(3);
  const folds=await enter(52);
  folds.move(0,463,375);
  folds.move(1,541,349);
  [454,526,596].forEach((x,i)=>folds.move(i+3,x,356));
  assert.equal(folds.item(6).interactive,false);
  folds.move(2,643,387);
  folds.proof(6);
});

test("a reflected clerk keeps the original sightline while the second desk and paired press preserve their independent impressions", async () => {
  const desk=await enter(53);
  desk.move(1,483,342);
  desk.dock(2,9);
  desk.move(3,499,359);
  assert.equal(desk.item(4).interactive,false);
  desk.dock(0,6);
  desk.move(3,549,381);
  assert.equal(desk.item(4).interactive,false);
  desk.move(3,549,358.7);
  desk.proof(4);
  const press=await enter(54);
  press.dock(0,8);
  press.move(1,508,374);
  press.inspect(2);
  press.move(4,657,405);
  assert.equal(press.item(5).interactive,false);
  press.move(4,657,328);
  press.move(3,459,331);
  press.move(4,657,405);
  press.proof(5);
});

test("a rubbing on the same face cannot pass for Lucia’s other side; the two separate boards require grazing light", async () => {
  const bound=await enter(55);
  const seen=exposeBothBoards(bound);
  assert.equal(seen.sameFace,.5,"A second rubbing of the same face must not count as Lucia’s other side");
  assert.equal(seen.flatLight,false,"Both seated boards must stay unreadable until the lamp grazes the far desk");
});
