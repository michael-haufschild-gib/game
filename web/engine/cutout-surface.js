const stageWidth = 960;
const stageHeight = 540;

// A phone at the projection's 1.6 DPR ceiling resolves about 1.66 pixels per
// stage unit. Eighths avoid reallocating the two animated textures while the
// browser chrome resizes. Desktop at or below native scale needs one texel.
export function prepareCutout(ctx, pixelScale = 1) {
  const requested = Number.isFinite(pixelScale) ? pixelScale : 1;
  const available = Math.min(requested, globalThis.devicePixelRatio || 1);
  const density = Math.min(1.625, Math.max(1, Math.floor(available * 8) / 8));
  const width = Math.round(stageWidth * density);
  const height = Math.round(stageHeight * density);
  const surface = ctx.canvas;
  if (surface.width !== width) surface.width = width;
  if (surface.height !== height) surface.height = height;
  ctx.setTransform(width / stageWidth, 0, 0, height / stageHeight, 0, 0);
}

export function changedBounds(prior, next) {
  if (!prior) return next;
  if (!next) return prior;
  const x = Math.min(prior[0], next[0]), y = Math.min(prior[1], next[1]);
  const right = Math.max(prior[0] + prior[2], next[0] + next[2]);
  const bottom = Math.max(prior[1] + prior[3], next[1] + next[3]);
  return [x, y, right - x, bottom - y];
}

export function performerBounds(m, x, y, size, canvas) {
  // The centre and half extents of the articulated envelope, in device pixels.
  const centerY = y - size * 63.5;
  const centerX = m.a * x + m.c * centerY + m.e;
  const center = m.b * x + m.d * centerY + m.f;
  const halfW = size * (72 * Math.abs(m.a) + 79.5 * Math.abs(m.c));
  const halfH = size * (72 * Math.abs(m.b) + 79.5 * Math.abs(m.d));
  const left = Math.max(0, Math.floor(centerX - halfW));
  const top = Math.max(0, Math.floor(center - halfH));
  const right = Math.min(canvas.width, Math.ceil(centerX + halfW));
  const bottom = Math.min(canvas.height, Math.ceil(center + halfH));
  return right > left && bottom > top ? [left, top, right - left, bottom - top] : null;
}
