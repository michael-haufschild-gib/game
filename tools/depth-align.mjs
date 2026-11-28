// Image models return depth maps a little shifted or scaled against the
// painting they were made from. This finds the scale and offset that line the
// map's edges up with the painting's edges, so haze follows every arch.

// Gradient magnitude of a grayscale image (Sobel), zero on the border.
export function edges(gray, width, height) {
  const out = new Float32Array(width * height);
  const at = (x, y) => gray[y * width + x];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const gx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
      const gy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
      out[y * width + x] = Math.hypot(gx, gy);
    }
  }
  return out;
}

function sample(image, width, height, x, y) {
  const x0 = Math.max(0, Math.min(width - 2, Math.floor(x))), y0 = Math.max(0, Math.min(height - 2, Math.floor(y)));
  const fx = Math.max(0, Math.min(1, x - x0)), fy = Math.max(0, Math.min(1, y - y0));
  const i = y0 * width + x0;
  const top = image[i] + (image[i + 1] - image[i]) * fx;
  const bottom = image[i + width] + (image[i + width + 1] - image[i + width]) * fx;
  return top + (bottom - top) * fy;
}

// Normalised cross-correlation of the painting's edges with the map's edges
// read through a fit: painting pixel p sees map pixel centre + (p - centre)·s + t.
export function agreement(painting, map, width, height, fit) {
  const cx = width / 2, cy = height / 2, margin = Math.round(width / 24);
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0, n = 0;
  for (let y = margin; y < height - margin; y++) {
    const my = cy + (y - cy) * fit.sy + fit.ty;
    for (let x = margin; x < width - margin; x++) {
      const a = painting[y * width + x];
      const b = sample(map, width, height, cx + (x - cx) * fit.sx + fit.tx, my);
      sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b; n++;
    }
  }
  const spread = Math.sqrt((saa / n - (sa / n) ** 2) * (sbb / n - (sb / n) ** 2));
  return spread > 0 ? (sab / n - (sa / n) * (sb / n)) / spread : 0;
}

// Scale and offset along one axis trade against each other, so each axis is
// searched as a grid of both around the best fit so far.
function searchAxis(painting, map, size, start, [scale, offset], [scaleStep, scaleReach, offsetStep, offsetReach]) {
  let best = start;
  for (let i = -scaleReach; i <= scaleReach; i++) {
    for (let j = -offsetReach; j <= offsetReach; j++) {
      const fit = { ...best, [scale]: start[scale] + i * scaleStep, [offset]: start[offset] + j * offsetStep };
      const score = agreement(painting, map, size.width, size.height, fit);
      if (score > best.score) best = { ...fit, score };
    }
  }
  return best;
}

// The best scale and offset (in pixels of the given size), from a coarse
// offset-only search down to fine steps on both axes.
export function bestFit(painting, map, width, height) {
  const size = { width, height };
  const identity = { sx: 1, sy: 1, tx: 0, ty: 0 };
  let fit = { ...identity, score: agreement(painting, map, width, height, identity) };
  const reach = Math.round(width / 16);
  const passes = [[0, 0, 1, reach], [0.01, 8, 0.5, 4], [0.0025, 4, 0.25, 2]];
  for (const pass of passes) {
    fit = searchAxis(painting, map, size, fit, ["sx", "tx"], pass);
    fit = searchAxis(painting, map, size, fit, ["sy", "ty"], pass);
  }
  return fit;
}

// The same fit as an ImageMagick AffineProjection (source → destination) for
// an image of the given full size, from a fit measured at the small size.
export function projection(fit, small, full) {
  const k = full.width / small.width;
  const cx = full.width / 2, cy = full.height / 2;
  const ox = cx * (1 - fit.sx) + fit.tx * k, oy = cy * (1 - fit.sy) + fit.ty * k;
  return [1 / fit.sx, 0, 0, 1 / fit.sy, -ox / fit.sx, -oy / fit.sy].map((v) => +v.toFixed(5)).join(",");
}
