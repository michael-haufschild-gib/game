const seats = {
  5: { 1: [5, 6] },
  31: { 1: [4, 5, 6], 2: [7] },
  47: { 0: [3, 6, 7, 9] },
  48: { 3: [9] },
};
export function matingReceiver(scene, carried, receiver) {
  return seats[scene]?.[carried]?.includes(receiver) ?? false;
}

// The exported position is the tenon, pin or pile end. A wrist goes partway
// along the solid. Only the plank points outward, from the heel to the pile.
function onShaft(p, length) {
  return [p.x + length * Math.cos(p.angle), p.y + length * Math.sin(p.angle)];
}
const grips = { 31: { 1: -29, 2: 18 }, 47: { 0: 33 }, 48: { 3: 27 } };
export function matingHandhold(scene, p) {
  if (scene === 5 && p.id === 1) return { x: p.x - 23, y: p.y + 39, rigged: false };
  const distance = grips[scene]?.[p.id];
  if (distance === undefined) return null;
  const [x,y] = onShaft(p, distance);
  return { x, y, rigged: false };
}
function tenonEnds(p, length) {
  return [[p.x, p.y], onShaft(p, length)];
}
export const rodEnds = p => [[p.x - 23, p.y + 39], [p.x, p.y]];
export const jettyPlank = p => tenonEnds(p, -Math.hypot(58, 46));
export const pileBrace = p => tenonEnds(p, Math.hypot(17, 43));
export const traversePost = p => tenonEnds(p, 74);
export const doorProp = p => tenonEnds(p, Math.hypot(32, 63));
