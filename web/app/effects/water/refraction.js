import { fluxAt } from "../../lighting/projection.js";

// Return horizontal travel per unit depth after refraction at a free surface.
// The coordinate system has y downward. The normal points into the air.
function submergedSlope(point,slope,source,shape) {
  const dx=point[0]-source[0],dy=point[1]-source[1];
  const d=Math.hypot(dx,dy),norm=Math.hypot(slope,1);
  const nx=slope/norm,ny=-1/norm,ix=dx/d,iy=dy/d;
  const cosine=-(nx*ix+ny*iy);
  if(cosine<=0 || dy<=0)return null;
  const eta=1/1.333;
  const bend=eta*cosine-Math.sqrt(1-eta*eta*(1-cosine*cosine));
  const ty=eta*iy+bend*ny;
  if(ty<=.015)return null;
  const incident=fluxAt(...point,source,shape);
  return {slope:(eta*ix+bend*nx)/ty,radiance:cosine*incident};
}

// Neighbouring rays bound the share of incident light carried by each strip
// of water. The same share focuses or spreads as its footprint changes.
export function transmittedRays(points,source,shape) {
  return points.map((p,i)=>{
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const s=(b[1]-a[1])/(b[0]-a[0]);
    const light=submergedSlope(p,s,source,shape);
    return light?{x:p[0],y:p[1],...light}:null;
  });
}
function landing(ray,y){return ray.x+(y-ray.y)*ray.slope;}
function exposure(a,b,y) {
  const width=Math.abs(landing(b,y)-landing(a,y));
  const depth=Math.max(0,y-(a.y+b.y)*.5);
  const density=(b.x-a.x)/Math.max(1,width);
  return Math.min(.58,(a.radiance+b.radiance)*.5*density*Math.exp(-depth*.011)*.7);
}
// Fill the strip between rays a and b from depth `from` to depth `to`, starting
// at the surface itself when `lip` is set.
function band(ctx,{a,b,colour},from,to,lip){
  const fade=ctx.createLinearGradient(0,from,0,to);
  for(const t of [0,.48,1]){
    const alpha=exposure(a,b,from+(to-from)*t);
    fade.addColorStop(t,`rgba(${colour},${alpha})`);
  }
  ctx.fillStyle=fade;ctx.beginPath();
  if(lip){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
  else{ctx.moveTo(landing(a,from),from);ctx.lineTo(landing(b,from),from);}
  ctx.lineTo(landing(b,to),to);ctx.lineTo(landing(a,to),to);ctx.closePath();ctx.fill();
}
function ribbon(ctx,a,b,bottom,colour){
  const lip=(a.y+b.y)*.5,strip={a,b,colour};
  if(bottom<=lip)return;
  const focus=(landing(b,0)-landing(a,0))/(a.slope-b.slope);
  if(focus>Math.max(a.y,b.y) && focus<bottom){
    band(ctx,strip,lip,focus,true);band(ctx,strip,focus,bottom,false);
  }else band(ctx,strip,lip,bottom,true);
}
export function lightBelow(ctx,points,bottom,{lamp,shape,flame}){
  const rays=transmittedRays(points,lamp,shape);
  const colour=[Math.round(186+45*flame),Math.round(210-25*flame),Math.round(222-112*flame)].join(",");
  ctx.save();ctx.globalCompositeOperation="screen";
  for(let i=1;i<rays.length;i++)if(rays[i-1] && rays[i])ribbon(ctx,rays[i-1],rays[i],bottom,colour);
  ctx.restore();
}
