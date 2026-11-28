import assert from "node:assert/strict";
import { test } from "node:test";
import { currentDepth, fingerprint } from "./depth.js";

test("the fingerprint is 32-bit FNV-1a, the hash the recorded depth sources were made with", () => {
  const text = (s) => new TextEncoder().encode(s);
  assert.equal(fingerprint(text("")), "811c9dc5");
  assert.equal(fingerprint(text("a")), "e40c292c");
  assert.equal(fingerprint(text("foobar")), "bf9cf968");
});

test("a depth map is used only while its painting is the one it was made from", () => {
  const painting = Uint8Array.from([82, 73, 70, 70, 1, 2, 3, 4]);
  const sources = { "lust/widow": fingerprint(painting) };
  assert.equal(currentDepth("lust/widow", fingerprint(painting), sources), "assets/depth/lust/widow.webp");
  const repainted = painting.slice();
  repainted[5] ^= 1;
  assert.equal(currentDepth("lust/widow", fingerprint(repainted), sources), null, "a repainted plate falls back");
  assert.equal(currentDepth("lust/after", fingerprint(painting), sources), null, "a new plate has no map yet");
});
