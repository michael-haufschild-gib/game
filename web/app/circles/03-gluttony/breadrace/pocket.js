import { oval,stroke } from "../../../cast/company/drawing.js";
import { husk } from "./channel.js";

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sat=t=>Math.max(0,Math.min(1,t));
const here=(s,x,y)=>[(x-s.actorWorldX)*s.facing,y-s.floorY];

export function parcelPose(state,body){
  const kind=state.millPinch??state.breadrace?.pocket;
  if(!kind)return null;
  const hip=[body.hip[0]+5,body.hip[1]-1.5],a=state.action;
  if(a?.room!==15 || a.phase==="approach")return {at:hip,kind};
  if(a.propId!==10 && a.propId!==kind+5)return {at:hip,kind};
  const wrist=here(state,a.handWorldX,a.handY),t=a.progress;
  if(a.phase==="reach")return {kind,at:mix(hip,wrist,sat(t*3))};
  if(a.phase!=="withdraw" || a.propId===10)return {at:hip,kind};
  // At a high hanging sack the folded sampler is caught on the tip of the
  // work hook. It comes down that shaft before the fold slips under the belt.
  const seam=here(state,a.contactWorldX,a.contactY);
  const end=mix(seam,wrist,sat(t*2.5));
  return {kind,at:mix(end,hip,sat((t-.40)/.6))};
}

export function grains(ctx,kind,x,y,size=1){
  if(kind===2){husk(ctx,x,y,.16,size*.84);return;}
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  if(kind===1){
    oval(ctx,-1,-.5,2.3,1.4,"#e6cf9c");oval(ctx,1.4,.4,1.7,1.1,"#cab388");
  }else{
    ctx.fillStyle="#d9dfd8";ctx.beginPath();ctx.moveTo(-3,.6);ctx.lineTo(-.8,-2.8);
    ctx.lineTo(1.6,-1.9);ctx.lineTo(2.7,.4);ctx.lineTo(0,1.8);ctx.closePath();ctx.fill();
    stroke(ctx,[[-.8,-2.4],[-.2,-.2],[1.8,.9]],"#929c95",.75);
  }
  ctx.restore();
}

export function travellingPinch(ctx,state,body){
  const p=parcelPose(state,body);
  if(!p)return;
  ctx.save();ctx.translate(...p.at);ctx.rotate(-.18);
  ctx.fillStyle="#a07144";ctx.beginPath();ctx.moveTo(-6,-2.6);ctx.lineTo(5.5,-3.4);
  ctx.lineTo(4.8,4);ctx.lineTo(.6,7.5);ctx.lineTo(-4.8,4);ctx.closePath();ctx.fill();
  stroke(ctx,[[-5.7,-2.1],[-.1,.1],[5.1,-2.8]],"#f1c990",1.25);
  grains(ctx,p.kind,0,-1.8,.85);ctx.restore();
}
