import { ROOM } from "../journey/trail.js";

// Rooms belong to circles seven at a time; the square after the ninth is the tenth.
export const circleOf = (scene) => (scene < 0 ? -1 : Math.min(9, Math.floor(scene / 7)));

const smooth = (t) => t * t * (3 - 2 * t);

// Which circles are seen and heard from world x, and how much of the far one:
// a single circle, or two across a join, crossfaded over one room width centred
// on the join. Wherever the joins move to, the blend follows them.
export function circlesAt(x, of = circleOf, roomWidth = ROOM) {
  const room = Math.max(0, Math.floor(x / roomWidth));
  const offset = x / roomWidth - room;
  const near = of(room);
  const ahead = offset >= 0.5;
  const far = of(ahead ? room + 1 : room - 1);
  if (far === near || far < 0) return { near, far: near, share: 0 };
  return { near, far, share: ahead ? smooth(offset - 0.5) : 1 - smooth(offset + 0.5) };
}
