import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "./gestures-fixture.mjs";

test("the waterlogged plank travels level and the weighted branch points at its missing brake only from the right mortise", async () => {
  const cut = await enter(42);
  cut.dock(1,5);
  cut.move(2,310,403);
  cut.wait(4);
  assert.equal(cut.item(6).interactive,false);
  cut.move(0,cut.item(3).x+17.4,cut.item(0).y);
  cut.wait(5);
  cut.proof(6);
  const wood=await enter(43);
  wood.move(1,438,360);
  wood.move(2,401,374);
  wood.wait(3);
  assert.equal(wood.item(3).interactive,false);
  wood.dock(0,5);
  wood.wait(2);
  wood.proof(3);
});

test("protecting the bearing clears the ash; the recorded descent shows both boat and hands in the old sightline", async () => {
  const ash=await enter(44);
  ash.move(0,403,403);
  ash.move(1,404,377);
  ash.wait(4);
  assert.equal(ash.item(3).interactive,false);
  ash.move(2,581,352);
  ash.wait(6);
  ash.proof(3);
  const brake=await enter(45);
  brake.wait(3);
  brake.dock(0,5);
  assert.equal(brake.item(3).interactive,false);
  brake.move(1,403,384);
  brake.move(2,501,395);
  brake.move(2,532,395);
  brake.proof(3);
});

test("the lower sill needs equal head and the transfer carriage must support both ends of the travelling brace", async () => {
  const sill=await enter(46);
  sill.dock(0,6);
  sill.dock(1,7);
  sill.move(2,343,403);
  sill.move(4,676,410);
  sill.wait(5);
  assert.equal(sill.item(5).interactive,false);
  sill.move(3,552,354);
  sill.wait(8);
  sill.proof(5);
  const brace=await enter(47);
  brace.dock(0,6);
  brace.move(1,367,405);
  brace.dock(2,8);
  brace.dock(0,7);
  brace.move(3,635,373);
  assert.equal(brace.item(5).interactive,false);
  brace.move(4,674,377);
  brace.move(3,635,373);
  brace.dock(0,9);
  brace.proof(5);
});

test("both boards are borne through the raised present curtain while the historical shadow stays down", async () => {
  const boards=await enter(48);
  boards.dock(1,8);
  boards.move(2,518,405);
  boards.wait(3);
  assert.equal(boards.item(6).interactive,false);
  boards.move(0,398,377);
  boards.wait(5);
  boards.dock(3,9);
  boards.move(2,518,343);
  boards.wait(2);
  boards.dock(5,10);
  boards.dock(4,11);
  boards.proof(6);
  assert.match(boards.play.snapshot().narrative,/while they can still tell me/iu);
});
