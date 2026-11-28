import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "./gestures-fixture.mjs";

test("the wet and dry bags make the stair pawl reachable, and the two correct brace lengths reveal the hinge", async () => {
  const house = await enter(2);
  house.dock(1, 2);
  house.wait(2);
  house.inspect(5);
  house.dock(0, 3);
  house.wait(2);
  house.proof(6);
  const shop = await enter(3);
  shop.dock(1, 5);
  shop.dock(0, 6);
  shop.move(2, 532, 406);
  shop.move(3, 327, 364);
  assert.equal(shop.item(4).interactive, false);
  shop.move(3, 398, 364);
  shop.proof(4);
});

test("the cleared gauge and equalized wells support a board and the articulated usher points at the real step", async () => {
  const sump = await enter(4);
  sump.dock(0, 8);
  sump.move(2, 539, 350);
  sump.move(1, 379, 278);
  sump.wait(4);
  sump.move(3, 642, sump.play.snapshot().shadowX);
  sump.proof(6);
  const wing = await enter(5);
  wing.move(0, 531.7, 323.7);
  wing.move(3, 365, 312);
  wing.dock(1, 5);
  assert.equal(wing.item(4).interactive, false);
  wing.move(2, 516, 404);
  wing.proof(4);
});

test("raising the lock pin frees a bench which needs the compensating lever arm to reach the missing row", async () => {
  const row = await enter(6);
  row.move(5, 363, 350);
  row.wait(2);
  row.move(0, 440, 373);
  row.inspect(1);
  row.dock(4, 1);
  row.wait(1);
  row.move(0, 697, 373);
  assert.equal(row.item(6).interactive, false);
  row.dock(2, 8);
  row.wait(2);
  row.move(0, 697, 373);
  row.proof(6);
});
