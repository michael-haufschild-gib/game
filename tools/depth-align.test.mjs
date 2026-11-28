import assert from "node:assert/strict";
import { test } from "node:test";
import { agreement, bestFit, edges, projection } from "./depth-align.mjs";

const W = 96, H = 54;
// A painted room, antialiased: a floor, a balcony rail, two columns and an arch.
function room(shiftX = 0, shiftY = 0, scale = 1) {
  const image = new Float32Array(W * H);
  const paint = (u, v) => (v > 40 ? 200 : 40) + (Math.abs(v - 10) < 1.5 ? 90 : 0)
    + ((u > 20 && u < 26) || (u > 68 && u < 74) ? 160 : 0)
    + (Math.abs(Math.hypot(u - 47, v - 30) - 16) < 2 && v < 30 ? 120 : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0;
    for (let k = 0; k < 16; k++) {
      const sx = x + ((k % 4) + 0.5) / 4 - 0.5, sy = y + (Math.floor(k / 4) + 0.5) / 4 - 0.5;
      sum += paint((sx - W / 2 - shiftX) / scale + W / 2, (sy - H / 2 - shiftY) / scale + H / 2);
    }
    image[y * W + x] = sum / 16;
  }
  return image;
}

test("a depth map drawn lower and larger than its painting is found and lined up", () => {
  const painting = edges(room(), W, H);
  const map = edges(room(1.5, 3, 1.04), W, H);
  const before = agreement(painting, map, W, H, { sx: 1, sy: 1, tx: 0, ty: 0 });
  const fit = bestFit(painting, map, W, H);
  assert.ok(fit.score > 0.9 && fit.score > before + 0.2, `aligned ${fit.score} from ${before}`);
  assert.ok(Math.abs(fit.ty - 3) < 0.6 && Math.abs(fit.tx - 1.5) < 0.6, `offset ${fit.tx}, ${fit.ty}`);
  assert.ok(Math.abs(fit.sx - 1.04) < 0.015 && Math.abs(fit.sy - 1.04) < 0.015, `scale ${fit.sx}, ${fit.sy}`);
});

test("a map already in register is left alone", () => {
  const painting = edges(room(), W, H);
  const fit = bestFit(painting, painting, W, H);
  assert.deepEqual([fit.sx, fit.sy, fit.tx, fit.ty], [1, 1, 0, 0]);
  assert.equal(projection(fit, { width: W, height: H }, { width: 2 * W, height: 2 * H }), "1,0,0,1,0,0");
});
