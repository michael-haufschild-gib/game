import { handling,received } from "./bedding.js";
import { stroke,oval } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { sleeve } from "../../../cast/ensemble/sleeve.js";
import { cut,image,note } from "./paper.js";
const homes=[53*960+895,54*960+61];
function floor(x){
  const u=x-54*960;
  if(u<332 ||u>626)return 423;
  if(u<403)return 423-14*(u-332)/71;
  return u<558?409:409+14*(u-558)/68;
}
function bend(a,b,len,side){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,h=side*Math.sqrt(Math.max(0,len*len-d*d/4));
  return [(a[0]+b[0])/2-dy/d*h,(a[1]+b[1])/2+dx/d*h];
}
function limb(c,art,a,b,leg,front){
  const joint=bend(a,b,leg?18:16,leg?-1:1),f=front?"#756150":"#4b453e";
  sleeve(c,art,a,joint,leg?[4.3,3]:[3.9,3],f);sleeve(c,art,joint,b,leg?[3,1.7]:[3,1.6],f);
  if(leg)stroke(c,[[b[0]-1,b[1]-2],b,[b[0]+5,b[1]]],"#3e382f",3);
  else {oval(c,...b,2.5,1.8,"#ac8b6d");stroke(c,[b,[b[0]+2.9,b[1]-.4]],"#bfa386",1.3);}
}
function dress(c,role,coart,top,lean,phase){
  c.save();c.translate(lean,top);
  if(role==="mino")c.scale(-1,1);
  if(!cut(c,role+"-coat",-12,-3,25,47)){c.fillStyle=coart;c.fillRect(-9,-1,19,39);}
  c.translate(0,-3);c.rotate(phase);
  if(!cut(c,role+"-head",-8.8,-17,18.5,19.5))oval(c,0,-8,6,8.5,"#a08469");
  c.restore();
}
function gait(dist,face,id,working){
  if(working)return [id?7:-6,0];
  const u=(Math.abs(dist)/27+id*.5)%1;
  return [(id?4:-5)+face*(u-Math.max(0,2*u-1))*-13,-4*Math.sin(Math.PI*Math.max(0,2*u-1))];
}
function nearHand(s,i,t,business,stoop){
  if(i===1&&s.route===2&&!s.resolved)return [22,-76];
  const {loaded,lower,packing}=business;
  let hand=loaded?[12,-22]:[14,-35];
  if(t<.002&&!loaded)hand=[31,-44];
  return [hand[0]+lower*(3+packing*1.3),hand[1]+stoop-lower*3];
}
function resident(c,r,s,i,x,world){
  const name=["viola","mino"][i],art=image(name+"-coat");
  const t=i?s.minoWalk:s.violaWalk,business=handling(r,s,i,t,world,homes[i]);
  const {face,loaded,lower,packing,moving}=business,dist=world-homes[i];
  const stoop=(loaded?5:1)+lower*(11+packing)+(moving?Math.sin(dist*.2)*1.5:0),top=-52+stoop;
  const watching=t>.998||(!moving&&!s.marks),near=nearHand(s,i,t,business,stoop);
  const far=[8,top+9+lower*9];
  c.save();c.translate(x,floor(world));c.scale(face*1.16,1.16);
  const a=gait(dist,face,0,!moving),b=gait(dist,face,1,!moving);
  limb(c,art,[-2,-29+stoop],a,true,false);limb(c,art,[1,-29+stoop],b,true,true);
  limb(c,art,[-2,top+2],far,false,false);dress(c,name,["#815040","#4a5961"][i],top,1,watching?.14:.02);
  received(c,business);
  if(!loaded&&!s.resolved&&(s.marks&(1<<i)))note(c,6,-41+stoop,15,10);
  limb(c,art,[3,top+1],near,false,true);c.restore();
}
export function neighbours(c,r,s){
  for(const i of [0,1]){
    const world=i?s.minoX:s.violaX,x=world-r.origin;
    if(Math.floor(world/960)!==r.scene)continue;
    performer(c,x,floor(world),1.23,ctx=>resident(ctx,r,s,i,x,world));
  }
}
