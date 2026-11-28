import { miniature } from "./miniature.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { spanDistance } from "../../../scenery/kit/shape-distance.js";
function stand(ctx,s) {
  const swing=s.angle+s.glass;
  stroke(ctx,[[790,423],[796,397],[822,397],[826,423]],"#524338",4);
  stroke(ctx,[[794,398],[822,398]],"#c6a379",2);
  ctx.save();ctx.translate(808,398);ctx.rotate(swing);
  ctx.beginPath();ctx.moveTo(-7,-19);ctx.bezierCurveTo(-8,-8,-6,-6,-1,-5);
  ctx.lineTo(1,-1);ctx.lineTo(-3,0);ctx.lineTo(4,0);ctx.lineTo(1,-1);
  ctx.lineTo(1,-5);ctx.bezierCurveTo(6,-7,7,-13,6,-20);ctx.closePath();
  ctx.fillStyle="rgba(172,181,167,.4)";ctx.fill();ctx.strokeStyle="#c9bda0";ctx.lineWidth=1;ctx.stroke();
  oval(ctx,-.5,-19.5,6.5,1.7,"rgba(207,197,166,.65)");ctx.restore();
  stroke(ctx,[[800,390],[803,393],[815,392],[818,389]],"#b8945d",2);
  stroke(ctx,[[796,410],[816,414],[851,421],[882,424+32*s.angle]],"#706247",1.7);
}
function brass(ctx,s,props) {
  const rest=props.find(p=>p.kind===2000),felt=props.find(p=>p.kind===2001);
  stroke(ctx,[[851,394],[894,394]],"#5e503e",4.7);
  stroke(ctx,[[854,392],[892,392]],"#caad77",1.3);
  if(rest) {
    const mirror=rest.x+2;
    stroke(ctx,[[mirror,387],[mirror,349],[857,335]],"#4d4134",7);
    stroke(ctx,[[mirror-2,383],[mirror-2,350],[856,336]],"#9a815d",1.4);
    for(let i=0;i<6;i++)stroke(ctx,[[mirror-3,356+i*4],[mirror+3,354+i*4]],"#665646",1.2);
    stroke(ctx,[[mirror-4,350],[mirror+3,345]],"#c5baa0",1.8);
    stroke(ctx,[[rest.x-5,393],[rest.x-5,389],[rest.x+1,386],[rest.x+6,387]],"#46362d",4.8);
    stroke(ctx,[[rest.x-3,388],[rest.x+3,386]],"#bc9378",1.3);
  }
  stroke(ctx,[[929,375],[934,371]],"#bb9d73",2.7);
  if(felt) {
    ctx.save();ctx.translate(felt.x,felt.y);ctx.rotate(s.free?-.16:.21);
    ctx.fillStyle="#616248";ctx.fillRect(-5,-3,10,9);stroke(ctx,[[-4,-2],[4,-2],[3,4]],"#9b9770",1.1);
    ctx.restore();
  }
}
function prints(ctx,s) {
  const toe=423+36*Math.tan(s.angle);
  stroke(ctx,[[849,423],[885,toe],[896,423]],"#45392e",5);
  stroke(ctx,[[849,421.6],[885,toe-1.4]],"#b19778",1.3);
  oval(ctx,839,422,7.5,1.4,"#d1c7a6");oval(ctx,839,422,5.5,.72,"#645544");
  oval(ctx,849,425,1.6,1.6,"#bd9a68");
}
export function paintPromptBox(ctx,room) {
  const s=room.peepshow;
  if(!s)return;
  miniature(ctx,s,room.reducedMotion?0:room.time);
  stand(ctx,s);prints(ctx,s);brass(ctx,s,room.props);
}
export function peepDistance(p,props,x,y) {
  if(p.kind===2000)return spanDistance(x,y,[p.x-6,p.y+1],[p.x+5,p.y-5])-3.5;
  if(p.kind===2001)return Math.hypot(Math.max(0,Math.abs(x-p.x)-5),Math.max(0,Math.abs(y-p.y)-4));
  if(p.kind===2002)return spanDistance(x,y,[800,378],[814,395])-3.6;
  if(p.kind===2004)return spanDistance(x,y,[831,422],[845,422])-1.4;
  return Math.hypot(x-p.x,y-p.y)-2.6;
}
