// Parametric positions on the cut use the four deformed nodes of their actual panel.
export function surface(fabric, u, v) {
  const x = Math.min(1, Math.max(0, u)) * (fabric.cols - 1);
  const y = Math.min(1, Math.max(0, v)) * (fabric.rows - 1);
  const col = Math.min(fabric.cols - 2, Math.floor(x));
  const row = Math.min(fabric.rows - 2, Math.floor(y));
  const at = (row * fabric.cols + col) * 2;
  const after = fabric.cols * 2;
  const { points } = fabric;
  const sample = (i) => {
    const top = points[i] + (points[i + 2] - points[i]) * (x - col);
    const hem = points[i + after] + (points[i + after + 2] - points[i + after]) * (x - col);
    return top + (hem - top) * (y - row);
  };
  return [sample(at), sample(at + 1)];
}

export function stroke(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function ink(ctx, fabric, points, color, width) {
  stroke(ctx, points.map(([u, v]) => surface(fabric, u, v)), color, width);
}

export function rows(fabric, u) {
  return Array.from({ length: fabric.rows }, (_, i) => surface(fabric, u, i / (fabric.rows - 1)));
}

export function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}
