import { bar, cutout } from "./contact-surfaces.js";

export const hull=cutout("M-20 10 -18 5 -14 2 -10-8 -8-16 0-21 7-19 9-12 8-6 17 1 18 7 12 10Z");
export const hood=cutout("M-11-14Q-9-28 3-27L13-23 19-18 19-11 14-6 11-4 7-8 1-9 -9-7Z");
export const stand=cutout("M-25 10 -17 7 11 7 20 10 22 13 17 15 -22 16 -26 14Z");

export function lampDistance(q) {
  return Math.min(hull.distance(q),hood.distance(q),stand.distance(q),
    bar(q,[-24,-13],[-25,0],3.6),bar(q,[-25,0],[-17,3],3.6));
}
export function lanternDistance(q,facing=1){return lampDistance([q[0]*facing+16,q[1]-14]);}
