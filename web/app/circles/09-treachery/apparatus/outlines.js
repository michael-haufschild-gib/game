import { cutout } from "../../../scenery/kit/contact-surfaces.js";

export const dockBlock=cutout("M-15-9L-2-12 13-10 16-4 13 10 -12 11 -16 5Z");
export const dockBell=cutout("M-22 8Q-11 1-11-12Q-10-23-1-23Q8-23 10-12Q10 2 20 8L23 14Q0 21-24 13Z");
export const frostIce=cutout("M-24-28L-8-29 13-26 24-31 28-22 24 22 11 27 -10 24 -23 28Z");
export const frameLens=cutout("M-21-16L-4-19 19-14 21 12 4 18 -18 13Z");
export const memoryBowl=cutout("M-46-10Q-17-24 11-20Q37-19 47-10Q44 4 29 13Q-5 26-30 11Q-42 6-46-10Z");
export const floesShoe=cutout("M-13 8L-10-7 11-11 18-3 10 5Z");
export const pressPlaten=cutout("M-76-5L-45-9 73-8 83-2 77 8 -72 9Z");

export const stickWidths=[40,29,32,25,23];
const typeTeeth=[[2,1,4],[1,4,1],[4,1,3],[0,2,1],[3,4,3]];
export function stickOutline(id){
  const w=stickWidths[id],cut=typeTeeth[id],corners=[[-w,-7],[w,-8],[w,5]];
  for(let i=2;i>=0;i--){
    const x=-w*.45+i*w*.46;
    corners.push([x+4,6],[x,7+cut[i]*1.6],[x-4,6]);
  }
  return [...corners,[-w,6]];
}
