import { cut } from "./paper.js";

const sleeves=new WeakMap(),shoulder=[46,65],joint=[102,190],tip=[432,34];
const upper=16.6,lower=26.4;
const cutLine=[[164,-5],[123,113],[105,155],[86,208],[82,263]];

function piece(image,near) {
  const canvas=document.createElement("canvas");canvas.width=448;canvas.height=254;
  const ctx=canvas.getContext("2d");
  ctx.beginPath();ctx.moveTo(near?448:0,-5);
  for(const [x,y] of cutLine)ctx.lineTo(x+(near?-7:7),y);
  ctx.lineTo(near?448:0,260);ctx.closePath();ctx.clip();
  cut(ctx,image,1774,[483,260,448,254],[0,0,448,254]);
  return canvas;
}

function dressArm(image) {
  if(!sleeves.has(image))sleeves.set(image,[piece(image,false),piece(image,true)]);
  return sleeves.get(image);
}

function armJoints(start,end) {
  const dx=end[0]-start[0],dy=end[1]-start[1],distance=Math.hypot(dx,dy);
  const reach=Math.min(upper+lower,Math.max(lower-upper,distance));
  const x=distance>0?dx/distance:0,y=distance>0?dy/distance:-1;
  const along=(upper*upper+reach*reach-lower*lower)/(2*reach);
  const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
  return {elbow:[start[0]+along*x-bend*y,start[1]+along*y+bend*x],
    wrist:[start[0]+reach*x,start[1]+reach*y]};
}
export const foldedElbow=(start,end)=>armJoints(start,end).elbow;

function hinge(ctx,paper,from,to,a,b) {
  const dx=to[0]-from[0],dy=to[1]-from[1],tx=b[0]-a[0],ty=b[1]-a[1];
  const scale=Math.hypot(tx,ty)/Math.hypot(dx,dy);
  ctx.save();ctx.translate(...a);ctx.rotate(Math.atan2(ty,tx)-Math.atan2(dy,dx));
  ctx.scale(scale,scale);ctx.drawImage(paper,-from[0],-from[1]);ctx.restore();
}

export function reach(ctx,art,p) {
  const [sleeve,cuff]=dressArm(art),{elbow,wrist}=armJoints(p.shoulder,p.wrist);
  hinge(ctx,sleeve,shoulder,joint,p.shoulder,elbow);
  hinge(ctx,cuff,joint,tip,elbow,wrist);
}
