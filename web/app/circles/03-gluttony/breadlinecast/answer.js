import { stroke } from "../../../cast/company/drawing.js";
import { ease } from "./supper.js";

const clamp=n=>Math.min(1,Math.max(0,n));
const point=(p,x,y,w)=>[p[0]+(x-p[0])*w,p[1]+(y-p[1])*w];
function tecla(p,heard,s){
  const {attention,reply,served}=heard;
  p.head+=.28*attention-.19*reply;p.lean-=.11*attention;
  p.far=point(p.far,414.6,271.2,reply);
  // During the handoff her near palm has to stay underneath the actual bread.
  if(s.offered && s.take>.02 && s.lower<1)return;
  p.hand=point(p.hand,served?425.5:424.2,served?271:269.7,reply);
}
function livia(p,heard,s){
  const {attention,reply,served}=heard;
  p.head-=.34*attention-.22*reply;p.lean+=.09*attention;
  p.far=point(p.far,461,270.5,reply);
  if(s.offered && Math.abs(s.give[0]-453.5)>2.4)return;
  p.hand=point(p.hand,served?455:447.6,served?269:272.4,reply);
}
export function womenAt(s,near,heard){
  const {accept,give,offer,lower}=s;
  const cover=clamp(1-Math.abs(near-422)/110)*(1-offer);
  const a={x:421.4,y:277.8,size:.87,far:[417.7+cover*3.8,272.8-cover*2.9],
    hand:accept,lean:-.06*offer,head:.13+.12*cover-.23*offer+.11*lower};
  const b={x:454.3,y:277.6,size:.87,far:[460.6,273],hand:give,
    lean:-.11*offer+.07*lower,head:-.05+.16*offer-.13*lower};
  if(heard?.role==="tecla")tecla(a,heard,s);
  if(heard?.role==="livia")livia(b,heard,s);
  return [a,b];
}
export function tinShift(heard,s){
  return heard?.role==="tecla" && heard.served?2.2*heard.reply*ease((s.lower-.95)*20):0;
}
export function openedSacking(ctx,heard,s){
  if(heard?.role!=="livia" || heard.reply<=0 || s.offered && Math.abs(s.give[0]-453.5)>2.4)return;
  const r=heard.reply,left=453.8-r*(heard.served?5.7:9.4),top=273.2-r*1.8;
  ctx.save();ctx.globalAlpha*=r;
  ctx.beginPath();ctx.moveTo(458.4,top-.9);ctx.lineTo(left+.7,top-1.3);
  ctx.lineTo(left,top+1.7);ctx.lineTo(450.2,275.6);ctx.lineTo(459,274.7);ctx.closePath();
  ctx.fillStyle="#88725a";ctx.fill();
  for(let i=0;i<4;i++)stroke(ctx,[[left+i*1.5,top-.3],[left+i*1.5+.9,top+2.5]],"#bbab8e",.55);
  stroke(ctx,[[left-.9,top+.9],[left+3,top+.2],[453.7,top+1.2]],"#d2bda0",.7);
  ctx.restore();
}
