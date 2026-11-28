import assert from "node:assert/strict";
import { test } from "node:test";
import { circlesAt } from "./circles.js";

const weightOf = (blend, circle) =>
  (blend.near === circle ? 1 - blend.share : 0) + (blend.far === circle && blend.far !== blend.near ? blend.share : 0);

test("walking across a join hands one circle to the next without a jump", () => {
  const of = (room) => (room < 3 ? 0 : 1);
  let last = 1;
  for (let x = 960; x <= 4 * 960; x += 8) {
    const blend = circlesAt(x, of, 960);
    const first = weightOf(blend, 0);
    assert.ok(Math.abs(first - last) < 0.02, `circle weight jumped from ${last} to ${first} at x=${x}`);
    assert.ok(Math.abs(first + weightOf(blend, 1) - 1) < 1e-9);
    last = first;
  }
  assert.equal(weightOf(circlesAt(2.5 * 960, of, 960), 0), 1);
  assert.equal(weightOf(circlesAt(3.5 * 960, of, 960), 1), 1);
  assert.ok(Math.abs(weightOf(circlesAt(3 * 960, of, 960), 0) - 0.5) < 1e-9);
});

test("a circle's join follows its rooms when they are moved", () => {
  const longer = (room) => (room < 5 ? 0 : 1);
  assert.equal(circlesAt(3 * 960, longer, 960).share, 0);
  assert.ok(circlesAt(5 * 960, longer, 960).share > 0.49);
});
