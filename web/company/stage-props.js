import { oval, path, stroke } from "./drawing.js";

const TICKET = new Path2D("M-1 -1L6 -3 9 0 1 2Z");
const CUP = new Path2D("M-10 -2Q-8 7 0 7Q7 6 9 -2Z");
const TOWEL = new Path2D("M-1 0Q4 -1 8 -3L10 14 7 15 5 14 2 16Z");
const COIN = new Path2D("M-2 0Q2 -4 5 -2Q7 0 2 2Z");
const SHEET = new Path2D("M-1 0 13 -7 17 4 3 9Z");
const BILLET = new Path2D("M-18 -3 16 -5 19 -2 17 1 -18 1Z");
const SHOES = new Path2D("M-10 -4 -7 -5 -6 -2 -1 -1 1 1 -10 1Z M1 -5 5 -5 6 -3 11 -2 13 0 1 0Z");

export function ticket(ctx) {
  path(ctx, TICKET, "#c0a278", "#7f654e");
}
export function cup(ctx) {
  path(ctx, CUP, "#74685b", "#b19a77");
  oval(ctx, -0.5, -2, 9, 1.8, "#30292b");
}
export function towel(ctx) {
  path(ctx, TOWEL, "#b2a48c", "#70675d");
  stroke(ctx, [[2, 11], [6, 10], [9, 9]], "#8a5551", 1.3);
}
export function coin(ctx) {
  path(ctx, COIN, "#aa8652", "#c9a76d");
}
export function page(ctx) {
  path(ctx, SHEET, "#b4a387", "#796d61");
  stroke(ctx, [[3, 1], [10, -2]], "#796556", 0.85);
  stroke(ctx, [[5, 3], [12, 0]], "#796556", 0.65);
}
export function spoon(ctx) {
  stroke(ctx, [[0, 0], [6, -1], [12, 1]], "#a58d70", 1);
  oval(ctx, 13, 1, 3.8, 1.7, "#b09a79");
}
export function pencil(ctx) {
  stroke(ctx, [[-2, -2], [4, 4], [6, 5.5]], "#c3a479", 1.3);
}
export function candle(ctx) {
  stroke(ctx, [[2, 5], [2, -5]], "#aa9475", 1.8);
  oval(ctx, 2, -6.8, 1, 2.5, "#ebbc7f");
}

export function stool(ctx, x, y, scale, back = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  stroke(ctx, [[-14, -1], [-11, -22]], "#4a3835", 3.3);
  stroke(ctx, [[12, -1], [10, -22]], "#6b5041", 3.1);
  if (back) {
    stroke(ctx, [[12, -22], [14, -48], [18, -49]], "#775a45", 3.3);
    stroke(ctx, [[14, -42], [6, -41], [5, -32], [13, -33]], "#6a5144", 2);
  }
  ctx.translate(0, -23);
  path(ctx, BILLET, "#735643", "#977553");
  ctx.restore();
}

export function shoes(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  path(ctx, SHOES, "#392f2e", "#aa8e73");
  ctx.restore();
}
