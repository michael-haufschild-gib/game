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

// The orchestra's moving treads carry a foot that is within reach of their surface.
function onTread(trail,x,y,radius) {
  const tread=trail.wasm.orchestra_floor?.(x,y-radius);
  return tread>=0 && Math.abs(tread-y)<=Math.max(24,radius);
}

// Ladders hold by their rungs, water by its depth and floors by their surface.
function onSpan(span,x,y,slop) {
  if (span.kind === 5) return false;
  if (span.kind === 3) return onLadder(span, x, y, slop);
  if (x < span.left || x > span.right) return false;
  if (span.kind === 4 && y >= span.waterline - slop && y <= span.y0 + slop) return true;
  return Math.abs(y-floorHeight(span,x))<=slop;
}

export function groundAt(trail, x, y, radius) {
  if(deckAt(trail,x,y,radius)!==null || onTread(trail,x,y,radius))return true;
  const slop = Math.max(24, radius);
  return trail.terrain(trail.sceneAt(x)).some((span) => onSpan(span, x, y, slop));
}

export function waterlineAt(trail, x) {
  const span=supportAt(trail,x);
  return span?.kind===4 ? span.waterline : undefined;
}
