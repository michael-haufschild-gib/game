import { grain,linear,path,stroke } from "../../../scenery/kit/material.js";
import { standTree,woodlandPlate } from "./atlas.js";
const roots=[[193,340,91],[192,325,84],[168,303,82],[831,712,925]];
const heights=[226,299,187];
const wood=[["#51483e","#76624c","#a28767"],["#3f3b35","#665643","#92785b"],["#615143","#79634e","#ab9275"]];
function trunk(ctx,k,h,texture){
  const width=[15,25,12][k];
  const d=new Path2D();
  d.moveTo(-width,0);d.lineTo(-width*.54,-h*.29);d.lineTo(-width*.61,-h*.47);
  d.lineTo(-2,-h*.72);d.lineTo(5,-h*.8);d.lineTo(9,-h*.78);
  d.lineTo(5,-h*.54);d.lineTo(width*.49,-h*.36);d.lineTo(width*.8,-9);d.lineTo(width*1.5,1);d.closePath();
  const [shadow,tone,rim]=wood[k];
  path(ctx,d,linear(ctx,[-width,0],[width,-8],[[0,shadow],[.62,tone],[1,shadow]]),rim);
  grain(ctx,d,texture);
  for(let n=0;n<5;n++){
    const x=-width*.55+n*width*.25;
    stroke(ctx,[[x,0],[x*.62-1,-h*.26],[x*.8-3,-h*.43],[x*.35+2,-h*.62]],n%2?tone:shadow,1.4);
  }
}
function limb(ctx,[x,y],[len,angle,wide],k,twig,depth){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  const dir=wide*.55;
  const d=new Path2D();
  d.moveTo(-wide*.42,2);d.lineTo(-wide*.58,-len*.4);d.lineTo(dir*.1,-len*.67);
  d.lineTo(dir,-len);d.lineTo(dir+1.8,-len-1);d.lineTo(dir*.6+2,-len*.64);
  d.lineTo(wide*.21,-len*.42);d.lineTo(wide*.45,0);d.closePath();
  path(ctx,d,wood[k][1],wood[k][2]);
  stroke(ctx,[[0,0],[-wide*.18,-len*.43],[3,-len*.68],[dir,-len*.94]],wood[k][0],.9);
  if(depth){
    const sign=depth%2?1:-1;
    limb(ctx,[1,-len*.76],[len*.57,-.43+twig,wide*.6],k,twig*.6,depth-1);
    limb(ctx,[0,-len*.53],[len*.63,.68*sign+twig*.85,wide*.53],k,twig*.65,depth-1);
  }
  ctx.restore();
}
function crown(ctx,anchor,kind,angle,velocity,texture){
  const h=heights[kind],sway=angle*(kind===1?1.45:1.75);
  ctx.save();ctx.translate(anchor,411);trunk(ctx,kind,h,texture);
  for(const [x,y,l,angle0,w] of [[3,-.64,.36,-.71,8],[0,-.50,.42,.96,9],[4,-.76,.34,.15,7]]){
    limb(ctx,[x,y*h],[l*h,angle0+sway,w*(kind===1?1.5:.9)],kind,-velocity*.075,2);
  }
  ctx.restore();
}
export function trees(ctx,r,idx,texture){
  const s=r.woodland,image=woodlandPlate();
  ctx.save();ctx.globalAlpha=.91;
  for(const k of [1,2,0]){
    const speed=r.reducedMotion?0:s.velocity[k];
    if(image)standTree(ctx,image,k,[roots[idx][k],heights[k]],s.angles[k],speed);
    else crown(ctx,roots[idx][k],k,s.angles[k],speed,texture);
  }
  ctx.restore();
}
