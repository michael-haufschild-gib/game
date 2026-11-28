import { stampResident } from "../../lighting/relighting/surface.js";

const dyes={carter:0,orso:0,neri:0,leone:0,silvio:0,tilde:0,usher:1,lover:1,ottavia:1,nella:1,mina:1,
  ada:2,girl:2,bina:2,printer:2,lucia:2,clerk:3,tenor:3,bice:3};
export const dyeFor=person=>dyes[person];

export function drawRegisteredBone(ctx,image,mark,from,to,material){
  const [sx,sy,w,h,px,py,ex,ey]=mark;
  const dx=to[0]-from[0],dy=to[1]-from[1];
  const distance=Math.hypot(dx,dy);
  if(distance<.02)return;
  const scale=distance/Math.hypot(ex-px,ey-py),registration=image.width/1536;
  ctx.save();ctx.translate(...from);ctx.rotate(Math.atan2(dy,dx)-Math.atan2(ey-py,ex-px));ctx.scale(scale,scale);
  const dest=[sx-px,sy-py,w,h];
  ctx.drawImage(image,sx*registration,sy*registration,w*registration,h*registration,...dest);
  stampResident(ctx,material[0],material[1],dest);
  ctx.restore();
}
