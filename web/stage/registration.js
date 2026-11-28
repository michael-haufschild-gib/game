import { plateMarks } from "./registration-data.js";

const deck = 423;
const water = 465;
const bottom = 540;

export function paintedHeight(mark, x) {
  if (typeof mark === "number") return mark;
  const point = Math.min(4, Math.max(0, x / 240));
  const i = Math.min(3, Math.floor(point));
  return mark[i] + (point - i) * (mark[i + 1] - mark[i]);
}

export function paintedFoot(scene, x) {
  return paintedHeight(plateMarks[scene][0], x);
}

export function paintedWater(scene, x) {
  const mark = plateMarks[scene][1];
  return mark === undefined ? null : paintedHeight(mark, x);
}

function section(from, to, y) {
  const start = y < from[1] ? 0 : from.length - 2;
  if (start === 0) return y * to[1] / from[1];
  const i = from.length === 4 && y < from[2] ? 1 : start;
  return to[i] + (y - from[i]) * (to[i + 1] - to[i]) / (from[i + 1] - from[i]);
}

function heights(scene, x) {
  const floor = paintedFoot(scene, x);
  const river = paintedWater(scene, x);
  return river === null ? [[0,floor,bottom],[0,deck,bottom]]
    : [[0,floor,river,bottom],[0,deck,water,bottom]];
}

export function rawToWorldY(scene, x, y) {
  const [from,to] = heights(scene, x);
  return section(from, to, y);
}

export function worldToRawY(scene, x, y) {
  const [from,to] = heights(scene, x);
  return section(to, from, y);
}

function paintColumn(ctx, image, scene, left, right) {
  const x = (left + right) * 480 / image.width;
  const [from,to] = heights(scene, x);
  const scale = image.height / bottom;
  for (let i = 1; i < from.length; i++) {
    const top = Math.round(to[i - 1] * scale);
    const end = Math.round(to[i] * scale);
    ctx.drawImage(image, left, from[i - 1] * scale, right - left, (from[i] - from[i - 1]) * scale,
      left, top, right - left, end - top);
  }
}

function columnCount(scene, quarter) {
  const at = quarter * 240;
  const span = (mark) => Math.abs(paintedHeight(mark, at) - paintedHeight(mark, at + 240));
  const delta = Math.max(...plateMarks[scene].map(span));
  return Math.max(1, Math.ceil(delta * 4));
}

export function paintRegistered(ctx, image, scene) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (plateMarks[scene].every(Number.isFinite)) {
    paintColumn(ctx, image, scene, 0, image.width);
    return;
  }
  for (let q = 0; q < 4; q++) {
    const count = columnCount(scene, q);
    for (let i = 0; i < count; i++) {
      const left = Math.round((q + i / count) * image.width / 4);
      const right = Math.round((q + (i + 1) / count) * image.width / 4);
      if (left < right) paintColumn(ctx, image, scene, left, right);
    }
  }
}
