import { cutout,silhouette } from "./contact-surfaces.js";

export const cloth=cutout("M-7-15 -9-20 -4-22 1-19 6-21 9-18 4-13Q15-6 18 6Q21 15 9 17L-11 17Q-24 15 -18 6Q-16-6 -7-15Z");
export function bagScale(state,item) {
  const wet=item.kind===9;
  const squash=state.sackCompression?.[Number(wet)]??0;
  const height=(wet?.97:1)*(1-squash);
  const width=(wet?1.13:1)*(1+.76*squash);
  return {height,width,top:(wet?13:15)-17*height};
}
export function bagDistance(state,p,x,y) {
  const s=bagScale(state,p);
  return silhouette([x-p.x,y-p.y-s.top],cloth,s.width,s.height);
}
