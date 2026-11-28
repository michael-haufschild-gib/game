const ankleHeight = 4.1;
const maxGrade = 3.4;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export const absoluteX = state => state.actorWorldX ?? (state.origin ?? 0) + state.actorX;

function paintedFloor(state, x) {
  const span = state.terrain?.find(piece =>
    piece.kind !== 3 && piece.kind !== 5 && x >= piece.left && x < piece.right
  );
  if (!span) return state.floorY;
  const fraction = (x - span.left) / (span.right - span.left);
  return span.y0 + (span.y1 - span.y0) * fraction;
}

function height(state, x) {
  return state.locomotion?.soleHeight?.(x) ?? paintedFloor(state, x);
}

function sameSurface(state, from, to) {
  return Math.abs(height(state, to) - height(state, from)) <= 2.5 + maxGrade * Math.abs(to - from);
}

// A boot may straddle a tread joint. Its weight cannot hang beyond a quay.
function lastFoothold(state, safe, far) {
  for (let i = 0; i < 6; i++) {
    const mid = (safe + far) / 2;
    if (sameSurface(state, safe, mid)) safe = mid;
    else far = mid;
  }
  return safe;
}

export function reachableSole(state, wanted) {
  const from = absoluteX(state);
  const end = clamp(wanted, from - 52, from + 52);
  const steps = Math.max(1, Math.ceil(Math.abs(end - from) / 4));
  let at = from;
  for (let i = 1; i <= steps; i++) {
    const next = from + (end - from) * i / steps;
    if (!sameSurface(state, at, next)) return lastFoothold(state, at, next);
    at = next;
  }
  return end;
}

export function grade(state, x) {
  const y = height(state, x);
  const left = y - height(state, x - 1);
  const right = height(state, x + 1) - y;
  const hasLeft = Math.abs(left) < maxGrade + 2.5;
  const hasRight = Math.abs(right) < maxGrade + 2.5;
  const sum = (hasLeft ? left : 0) + (hasRight ? right : 0);
  const mean = sum / Math.max(1, Number(hasLeft) + Number(hasRight));
  return clamp(mean, -maxGrade, maxGrade);
}

// The ankle pin lies above the leather, measured along the sole normal.
export function onGround(state, dx, lift = 0, roll = 0) {
  const x = absoluteX(state);
  const face = state.facing ?? 1;
  const contactX = reachableSole(state, x + dx);
  const pitch = Math.atan(grade(state, contactX) * face) + roll;
  const contactY = height(state, contactX);
  return {
    x: (contactX - x) * face + ankleHeight * Math.sin(pitch),
    y: contactY - state.floorY - ankleHeight * Math.cos(pitch) - lift,
    pitch, contactX, contactY, lift, planted: lift < .03,
  };
}

export function conform(state, foot) {
  const facing = state.facing ?? 1;
  const surface = onGround(state, foot.x * facing, 0, foot.pitch);
  foot.x = surface.x;
  foot.y += surface.y + ankleHeight;
  foot.pitch = surface.pitch;
  if (foot.knee) foot.knee[1] += onGround(state, foot.knee[0] * facing).contactY - state.floorY;
}
