import { cutout } from "../../../scenery/kit/contact-surfaces.js";
export const brass=cutout("M-9-4-3-6 0-4 2-6 8-4 10 0 7 4 3 4 1 1-2 4-8 5-10 2Z");
export const blank=cutout("M-14-8-6-9 4-8 13-10 15 7 4 9-2 7-13 8Z");
// Her thumb is on the upper left fold. The rest opens out toward the clerk.
export function offeredScrap(at){return {x:at.x+8.6,y:at.y+5.4,angle:-.08,scale:.72};}
export const shoe=cutout("M-12 0-11-8-6-9-2-6 0-1 6 0 11 2 13 5 11 6-9 5-12 3Z");
export const weight=cutout("M-16 4-12-6-4-10 7-9 15-4 18 5 10 9-10 10Z");
export const awning=cutout("M0 0 19-4 37-3 56-8 90-9 101-11 98 0 87 3 56 4 34 8 5 10Z");
export const stamp=cutout("M-10-5-4-10 2-7 8-9 10-3 7 5 2 4 0 1-3 5-7 6Z");
export const board=cutout("M-17-8-12-11 12-11 18-6 16 8-13 10-18 5Z");
export const step=cutout("M-24-7 21-8 25-5 24 2 18 3 17 10 13 10 12 3-15 4-14 10-19 10-22 4-25-1Z");
export function track(d){
  return [[153,360+(d.tilt-.5)*13],[174,355],[236,355+(d.tilt-.5)*22]];
}
export function sheetOnTray(d){
  const [,,end]=track(d),t=Math.min(1,d.travel/.79);
  const fall=Math.max(0,(d.travel-.79)/.21);
  return {x:165+(end[0]-165)*t+fall*5,y:354+(end[1]-355)*t+fall*32,angle:(d.tilt-.5)*.3+fall*2.84};
}
export function counterParts(s){
  const outside=Math.max(0,-s.lean),inside=Math.max(0,s.lean);
  return {canopy:17+outside*88,front:375-25*inside,rear:347+25*inside,shutter:352-48*inside};
}
