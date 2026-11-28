import assert from "node:assert/strict";
import { test } from "node:test";
import { uniformBlock } from "./layout.js";

test("fields keep declaration order and vec4 alignment", () => {
  const block = uniformBlock("Frame", [[["view"], ["lights", 16]], [["material"]]]);
  assert.equal(block.offset("view"), 0);
  assert.equal(block.offset("lights"), 4);
  assert.equal(block.offset("material"), 68);
  assert.equal(block.floats, 72);
  assert.equal(block.bytes, 288);
  assert.match(block.wgsl, /view: vec4f,\n {4}lights: array<vec4f,16>,\n {4}material: vec4f,/);
});

test("a duplicated or unknown field is refused", () => {
  assert.throws(() => uniformBlock("Frame", [[["view"], ["view"]]]), /declared twice/);
  assert.throws(() => uniformBlock("Frame", [[["view", 0]]]), /positive slot count/);
  assert.throws(() => uniformBlock("Frame", [[["view"]]]).offset("lights"), /no field lights/);
});
