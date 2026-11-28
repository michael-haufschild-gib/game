import { throughFerry } from "./ferry-mask.js";

function inRange({area,scale},beam){
  const [lx,ly]=beam.lamp,{slope,flare,wickHalf}=beam.shape.ferry;
  const [x,y,w,h]=area,[sx,sy]=scale;
  const last=(x+w)/sx-lx,first=Math.max(0,x/sx-lx);
  if(last<=first)return false;
  const edge=1+wickHalf+last*flare;
  return (y+h)/sy>ly+Math.min(first*slope,last*slope)-edge && y/sy<ly+Math.max(first*slope,last*slope)+edge;
}
function mask(c,frame,beam){
  const [sx,sy]=frame.scale,[x,y,w,h]=frame.area;
  c.save();c.setTransform(sx,0,0,sy,-x,-y);c.fillStyle="white";
  throughFerry(c,beam,()=>c.fillRect(x/sx,y/sy,w/sx,h/sy));c.restore();
}
// A lamp can cut through the middle of a sleeve. Grade the same bounded
// actor crop in open and shaded light, then select by the actual aperture.
export function printedInFerryLight(surface,frame,sheet,print){
  const beam=frame.lights.find(l=>l.shape?.ferry);
  if(!beam || !inRange(frame,beam)){print(surface,frame);return;}
  const dark=frame.lights.filter(l=>l!==beam),lit=sheet("ferryCloth");
  const stencil=sheet("ferryLight"),[,,w,h]=frame.area;
  const direct={...beam,shape:[0,0,0,0]};
  print(surface,{...frame,lights:dark});
  print(lit,{...frame,lights:[...dark,direct]});
  mask(stencil,frame,beam);
  lit.save();lit.resetTransform();lit.globalAlpha=1;lit.globalCompositeOperation="destination-in";
  lit.drawImage(stencil.canvas,0,0);lit.restore();
  surface.save();surface.resetTransform();surface.globalAlpha=1;surface.globalCompositeOperation="destination-out";
  surface.drawImage(stencil.canvas,0,0,w,h,0,0,w,h);surface.globalCompositeOperation="lighter";
  surface.drawImage(lit.canvas,0,0,w,h,0,0,w,h);surface.restore();
}
