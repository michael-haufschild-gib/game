import { deckAt } from "./rides.js";

export function floorHeight(span,x) {
  const t = (x - span.left) / Math.max(1, span.right - span.left);
  return span.y0+(span.y1-span.y0)*t;
}

export function supportAt(trail,x) {
  return trail.terrain(trail.sceneAt(x)).find((s) => s.kind!==3 && s.kind!==5 && x>=s.left && x<s.right);
}

function onLadder(span,x,y,slop) {
  return Math.abs(x-span.left) <= slop && y >= span.y0-slop && y <= span.y1+slop;
}

export function groundAt(trail, x, y, radius) {
  if(deckAt(trail,x,y,radius)!==null)return true;
  const tread=trail.wasm.orchestra_floor?.(x,y-radius);
  if(tread>=0 && Math.abs(tread-y)<=Math.max(24,radius))return true;
  const spans = trail.terrain(trail.sceneAt(x));
  const slop = Math.max(24, radius);
  for (const span of spans) {
    if (span.kind === 5) continue;
    if (span.kind === 3) {
      if (onLadder(span, x, y, slop)) return true;
      continue;
    }
    if (x < span.left || x > span.right) continue;
    if (span.kind === 4 && y >= span.waterline - slop && y <= span.y0 + slop) return true;
    if (Math.abs(y-floorHeight(span,x))<=slop) return true;
  }
  return false;
}

export function waterlineAt(trail, x) {
  const span=supportAt(trail,x);
  return span?.kind===4 ? span.waterline : undefined;
}
