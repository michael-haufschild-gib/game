import assert from "node:assert/strict";
import { test } from "node:test";
import { hookDispatchers } from "./hooks.js";

test("a bare stage gets identity hooks", () => {
  const wgsl = hookDispatchers([]);
  assert.match(wgsl, /fn backdropSurface\(p: vec2f, colour: vec3f\) -> vec3f \{\n {4}var v = colour;\n {4}return v;\n\}/);
  assert.match(wgsl, /fn servicePanel\(p: vec2f\) -> bool \{\n {4}return false;\n\}/);
  assert.match(wgsl, /fn lampOptics\(p: vec2f, i: u32\) -> f32 \{\n {4}return -1\.;\n\}/);
  assert.match(wgsl, /fn lampOcclusion\(p: vec2f, lamp: vec4f, i: u32\) -> f32 \{\n {4}return 1\.;\n\}/);
});

test("registered effects run in registration order", () => {
  const wgsl = hookDispatchers([
    { id: "court", hooks: { backdropSurface: "wetCourtyard", lampOptics: "hoodBeam" } },
    { id: "ice", hooks: { backdropSurface: "throughFrost", lampOptics: "ferryBeam", lampOcclusion: "ironCurtain" } },
  ]);
  assert.match(wgsl, /v = wetCourtyard\(p, v\);\n {4}v = throughFrost\(p, v\);/);
  assert.match(wgsl, /let r = hoodBeam\(p, i\); if r >= 0\. \{ return r; \} \}\n {4}\{ let r = ferryBeam\(p, i\);/);
  assert.match(wgsl, /return 1\. \* ironCurtain\(p, lamp, i\);/);
});

test("unknown hooks and competing single owners are refused", () => {
  assert.throws(() => hookDispatchers([{ id: "x", hooks: { nowhere: "f" } }]), /unknown stage hook nowhere/);
  assert.throws(() => hookDispatchers([{ id: "a", hooks: { panelFace: "f" } }, { id: "b", hooks: { panelFace: "g" } }]), /accepts one effect/);
});
