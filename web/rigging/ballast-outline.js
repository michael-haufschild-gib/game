import { cutout, local, point, silhouette } from "./contact-surfaces.js";
import { spanDistance } from "../play/shape-distance.js";

export const pigFace=cutout("M-25 5 -22-4 -12-11 11-11 23-5 26 6 20 12 -16 14 -24 11Z");
export const mendingRibbon=cutout("M-10-5 -19-8 -25-7 -29-14 -33-14 -28-4 -18-3 -11 0Z");
const loop=Array.from({length:33},(_,i)=>[6.8*Math.cos(i*Math.PI/16),8.364*Math.sin(i*Math.PI/16)]);

export function ballastDistance(q,scale=1) {
  const pt=local(point(-.5,-13.7),q[0]/scale,q[1]/scale,.16);
  const ring=Math.min(...loop.slice(1).map((b,i)=>spanDistance(...pt,loop[i],b)))-2;
  return Math.min(silhouette(q,pigFace,scale),silhouette(q,mendingRibbon,scale),Math.max(ring,0)*scale);
}
