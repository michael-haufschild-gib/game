// The theatrical overlap is shared with wingU and plateAt in world.wgsl.
// Register heights before this pass so both drawings meet on the same deck.
const span = 960;
const lap = .019 * span;
const edge = .08 * span;

export function wingU(x) {
  if (x < edge) return Math.max(.001, .08 * (x + lap) / (edge + lap));
  if (x > span - edge) return Math.min(.999, .92 + .08 * (x - span + edge) / (edge + lap));
  return x / span;
}

function strip(ctx, photo, start, end, x, width) {
  const source = wingU(start) * photo.width;
  const sourceWidth = (wingU(end) - wingU(start)) * photo.width;
  ctx.drawImage(photo, source, 0, sourceWidth, photo.height, x, 0, width, 540);
}

function wing(ctx, photo, left) {
  strip(ctx, photo, 0, edge, left, edge);
  strip(ctx, photo, edge, span - edge, left + edge, span - 2 * edge);
  strip(ctx, photo, span - edge, span, left + span - edge, edge);
}

function feather(left, right, makeCanvas) {
  const height = Math.max(left.height, right.height);
  const width = Math.ceil(2 * lap / span * Math.max(left.width, right.width));
  const patch = makeCanvas(width, height);
  const ctx = patch.getContext("2d", {alpha:false});
  ctx.scale(1, height / 540);
  strip(ctx, left, span - lap, span + lap, 0, width);
  for (let col = 0; col < width; col++) {
    const t = (col + .5) / width;
    const x = -lap + col * 2 * lap / width;
    const source = Math.min(right.width - 1, Math.floor(wingU(x + lap / width) * right.width));
    ctx.globalAlpha = t * t * (3 - 2 * t);
    ctx.drawImage(right, source, 0, 1, right.height, col, 0, 1, 540);
  }
  return patch;
}

export function drawPlatePair(makeCanvas) {
  const stock = new WeakMap();
  return (ctx, photos, left) => {
    const [a,b] = photos;
    let neighbors = stock.get(a);
    if (!neighbors) { neighbors = new WeakMap(); stock.set(a, neighbors); }
    let join = neighbors.get(b);
    if (!join) { join = feather(a, b, makeCanvas); neighbors.set(b, join); }
    wing(ctx, a, left);
    wing(ctx, b, left + span);
    ctx.drawImage(join, left + span - lap, 0, 2 * lap, 540);
  };
}
