import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { paper } from "../../04-greed/reliefseat/paper.js";
import { stamp } from "./stock.js";
const dyes=[["#454d55","#6b7c83","#ad8668"],["#484337","#746f49","#baa084"]];
const lerp=(a,b,t)=>a+(b-a)*t;
function arm(ctx,shoulder,hand,dye,far){
  const elbow=[lerp(shoulder[0],hand[0],.4)-3.5,(shoulder[1]+hand[1])*.51+6];
  limb(ctx,shoulder,elbow,3.9,3.2,dye[Number(!far)]);limb(ctx,elbow,hand,2.9,1.7,dye[2]);
  oval(ctx,...hand,2.6,2.1,dye[2]);
}
function leg(ctx,hip,foot,sore,colour){
  const knee=[(hip[0]+foot[0])*.5+(sore?6:2.2),(hip[1]+foot[1])*.5];
  limb(ctx,hip,knee,5.3,3.3,colour);limb(ctx,knee,foot,3.4,2,colour);
  stroke(ctx,[[foot[0]-1,foot[1]-1],foot,[foot[0]+5,foot[1]]],"#322e2b",3.4);
}
function shoes(ctx,i,b,crouch){
  const phase=b.walked*Math.PI/20,step=Math.min(1,Math.abs(b.vx)/80),climb=b.mode===5||b.mode===6;
  const hip=[0,-27+crouch*7],stride=Math.sin(phase)*step*8;
  if(climb){
    const x=(b.anchor-b.x)*b.facing-3;
    const rung=offset=>Math.max(b.top,419-11*Math.floor((419-b.feet+offset)/11));
    leg(ctx,hip,[x-2,rung(1)-b.feet],false,dyes[i][0]);
    leg(ctx,hip,[x+1,rung(10)-b.feet],Boolean(i),dyes[i][1]);
    return;
  }
  leg(ctx,hip,[-4-stride,-1-Math.max(0,Math.cos(phase))*step*4],false,dyes[i][0]);
  leg(ctx,hip,[6+stride+(i?2:0),-1-Math.max(0,-Math.cos(phase))*step*(i?2.5:5)],Boolean(i),dyes[i][1]);
}
function cane(ctx,hand,foot){
  const [x,y]=hand;
  stroke(ctx,[[x-3,y-1],[x-1,y-4],[x+3,y-4],[x+4,y-1],foot],"#483c30",3);
  stroke(ctx,[[x+3,y],[foot[0]+.5,foot[1]]],"#b29667",1.45);
  stroke(ctx,[[x-3,y-1],[x-4,y+4],[x,y+8],[x+2,y+2]],"#63798b",1);
}
function wear(ctx,crouch){
  if(stamp(ctx,"worn",-13,-53+crouch*5,29,36))return;
  ctx.fillStyle="#b4ab96";ctx.fillRect(-9,-50,19,29);
  for(const dx of [-4,-2,0])stroke(ctx,[[dx,-49],[dx+1,-23]],"#53647a",.9);
}
function figure(ctx,i,b,p){
  const name=i?"lena":"irene",ink=dyes[i],dip=p.crouch*5,face=b.facing;
  ctx.save();ctx.translate(b.x,b.feet);ctx.scale(face,1);
  shoes(ctx,i,b,p.crouch);
  const hand=q=>[face*(q[0]-b.x),q[1]-b.feet];
  const far=hand(p.far),near=hand(p.near);
  arm(ctx,[-3,-48+dip],far,ink,true);
  paper(ctx,name+"-coat",-10,-53+dip,23,30);
  if(p.worn)wear(ctx,p.crouch);
  ctx.save();ctx.translate(1,-50+dip);ctx.rotate(p.gaze);
  paper(ctx,name+"-head",-6,-20,16,19);ctx.restore();
  arm(ctx,[3,-47+dip],near,ink,false);
  if(!i)cane(ctx,far,[far[0]-2,far[1]+31]);
  if(p.worn)stroke(ctx,[[near[0]-4,near[1]-4],[near[0]-1,near[1]-1]],"#536a82",3.8);
  ctx.restore();
}
export function woman(ctx,i,b,p){
  performer(ctx,b.x,b.feet,1,s=>figure(s,i,b,p));
}
