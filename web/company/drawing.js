export function mix(a, b, amount) {
  return a + (b - a) * amount;
}

export function smooth(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Each beat has time to move, hold, and withdraw. The still interval is part of the pose.
export function gesture(time, beats) {
  const t = time % beats.at(-1)[0];
  for (let i = 1; i < beats.length; i += 1) {
    const [end, to] = beats[i];
    if (t <= end) {
      const [start, from] = beats[i - 1];
      return mix(from, to, smooth((t - start) / (end - start)));
    }
  }
  return beats.at(-1)[1];
}

export function path(ctx, shape, colour, edge) {
  ctx.fillStyle = colour;
  ctx.fill(shape);
  if (edge) {
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = edge;
    ctx.stroke(shape);
  }
}

export function stroke(ctx, points, colour, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

export function oval(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function limb(ctx, start, end, top, tip, colour) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  ctx.beginPath();
  ctx.moveTo(start[0] + nx * top, start[1] + ny * top);
  ctx.lineTo(end[0] + nx * tip, end[1] + ny * tip);
  ctx.lineTo(end[0] - nx * tip, end[1] - ny * tip);
  ctx.lineTo(start[0] - nx * top, start[1] - ny * top);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}
