import assert from "node:assert/strict";
import { test } from "node:test";
import { qualityFor, resolutionGovernor } from "./governor.js";

test("sustained late frames lower the render scale, on-time frames restore it", () => {
  const governor = resolutionGovernor();
  for (let i = 0; i < 60; i++) governor.observe(16.7);
  for (let i = 0; i < 40; i++) governor.observe(33.4);
  const lowered = governor.scale;
  assert.ok(lowered < 1, `expected a lower scale, got ${lowered}`);
  assert.ok(lowered >= 0.55);
  for (let i = 0; i < 2000; i++) governor.observe(16.7);
  assert.equal(governor.scale, 1);
});

test("an occasional hitch does not change the scale", () => {
  const governor = resolutionGovernor();
  for (let i = 0; i < 600; i++) governor.observe(i % 50 === 0 ? 40 : 16.7);
  assert.equal(governor.scale, 1);
});

test("a 120 Hz display is judged against its own refresh, not 60 Hz", () => {
  const governor = resolutionGovernor();
  for (let i = 0; i < 60; i++) governor.observe(8.3);
  for (let i = 0; i < 40; i++) governor.observe(16.6);
  assert.ok(governor.scale < 1);
});

test("phones and reduced scales spend less on the air", () => {
  assert.ok(qualityFor(1, true).air < qualityFor(1, false).air);
  assert.ok(qualityFor(1, true).shafts < qualityFor(1, false).shafts);
  assert.ok(qualityFor(0.7, false).air < qualityFor(1, false).air);
});
