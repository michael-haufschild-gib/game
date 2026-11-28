import { oval,stroke } from "../../../cast/company/drawing.js";
import { woodlandPlate } from "./atlas.js";
// Source bounds and anatomical pins, measured against the 560-unit painting.
const parts={
  belly:[3,77,201,154,.48,.79],face:[219,74,163,156,.42,.82],
  wing:[391,63,165,198,.82,.13],far:[0,291,210,202,.91,.12],
  tail:[198,302,180,207,.87,.11],left:[369,369,100,112,.46,.80],right:[467,363,91,110,.52,.80],
};
function plate(ctx,image,id,[x,y],w,angle=0){
  const [a,b,c,d,u,v]=parts[id],m=image.naturalWidth/560,h=w*d/c;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.drawImage(image,a*m,b*m,c*m,d*m,-u*w,-v*h,w,h);ctx.restore();
}
function jaw(ctx,s){
  const h=s.beak??0;
  if(h<.03)return;
  ctx.save();ctx.translate(12.4,-14.6);ctx.rotate(h*.41);
  stroke(ctx,[[-1.7,-.6],[1.2,.5],[2,-.3]],"#5c5045",1.25);ctx.restore();
}
function hinge(ctx){
  for(const [x,y,r] of [[-2,-13,1.04],[5,-13,.75],[-8,-4,.71]]){
    oval(ctx,x,y,r+.38,r+.38,"#514534");oval(ctx,x-.13,y-.16,r,r,"#aa8e60");
    stroke(ctx,[[x-.6,y+.3],[x+.52,y-.33]],"#60523d",.52);
  }
}
export function paintedParrot(ctx,s){
  const im=woodlandPlate("woodland-parrot");
  if(!im)return false;
  const shake=s.shake??0,open=(s.spread??0)+Math.abs(shake)*.93,grip=s.grip??.5;
  ctx.save();ctx.scale(s.size??.77,s.size??.77);
  plate(ctx,im,"left",[-3.7,3.8],5.6,.17-grip*.16);
  plate(ctx,im,"right",[2.6,4.4],5.7,-.18+grip*.2);
  ctx.rotate(shake*.125);
  plate(ctx,im,"tail",[-8,-4],19.6,shake*.22);
  plate(ctx,im,"far",[-.2,-12],18,.85+open*.84);
  plate(ctx,im,"belly",[.1,.6],24.8,shake*.08);
  plate(ctx,im,"face",[4.5,-12.2],17.7,(s.turn??0)+shake*.15);
  jaw(ctx,s);plate(ctx,im,"wing",[-1,-13.1],17.4,-.20-open*.98);
  if(s.wood)hinge(ctx);
  ctx.restore();return true;
}
