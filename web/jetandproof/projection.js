import { leaf } from "../rigging/fraud/outlines.js";

export const proofScale=.83;
export const upperWick={id:-7,x:312,y:334+14/.54,visible:true};
const wall=[0,0,960,540];
const oak=[401,397,688,404];
export const scrim=[544,268,650,340];

// Intersect a forward ray with the finite edge of the desk or another flat.
function interval(p,d,lo,hi){
  if(Math.abs(d)<1e-8)return p<lo||p>hi?[Infinity,-Infinity]:[-Infinity,Infinity];
  const a=(lo-p)/d,b=(hi-p)/d;
  return [Math.min(a,b),Math.max(a,b)];
}
function crossing(m,d,rect,inside=false){
  const [xa,xb]=interval(m.x,d.x,rect[0],rect[2]),[ya,yb]=interval(m.y,d.y,rect[1],rect[3]);
  const entry=Math.max(xa,ya,0),exit=Math.min(xb,yb);
  return exit>=entry?(inside?exit:entry):Infinity;
}
function catches(m,dir,card){
  if(Math.abs(dir.y)<1e-8)return Infinity;
  const t=(card.y-m.y)/dir.y;
  if(t<=0)return Infinity;
  const u=(m.x+t*dir.x-card.x)/proofScale;
  return leaf.distance([u,0])<.001?t:Infinity;
}

export function reflectedPath(mirror,card,outgoing){
  const dir={x:Math.cos(outgoing),y:Math.sin(outgoing)};
  const sheet=catches(mirror,dir,card);
  const stop=Math.min(sheet,crossing(mirror,dir,oak),crossing(mirror,dir,scrim),crossing(mirror,dir,wall,true));
  return {end:[mirror.x+dir.x*stop,mirror.y+dir.y*stop],lands:sheet===stop};
}
