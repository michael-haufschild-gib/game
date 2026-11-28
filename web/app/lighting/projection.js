import { shaftExposure } from "../circles/06-heresy/chapel-air/grid.js";
import { ferryTransmission } from "../scenery/practicals/ferry.js";

// Fraction of the direct beam carried by the angular extent of a real
// window. A portion of the light is diffuse transmission through dusty
// glass. Candle, hearth and diffuse sky use the full angular field.
function ease(low,high,x){
  const t=Math.min(1,Math.max(0,(x-low)/(high-low)));
  return t*t*(3-2*t);
}
export function beamAt(x,y,lamp,size){
  if(size?.ferry)return ferryTransmission(size.ferry,x-lamp[0],y-lamp[1]);
  if(size?.shaft)return shaftExposure(size.shaft,x-lamp[0],y-lamp[1]);
  if(!size?.[3])return 1;
  const dx=x-lamp[0],dy=y-lamp[1],slope=size[2];
  const inverse=1/Math.hypot(slope,1);
  const axial=(dx*slope+dy)*inverse*Math.sign(size[3]),cross=Math.abs(dx-dy*slope)*inverse;
  const half=(size[0]+Math.abs(slope)*size[1])*inverse;
  const fringe=3+Math.max(0,axial)*Math.abs(size[3]);
  const pass=(1-ease(half,half+fringe,cross))*ease(-fringe,fringe,axial);
  return .32+.80*pass;
}

export function fluxAt(x,y,lamp,shape){
  const [lx,ly,radius,power]=lamp;
  return power*beamAt(x,y,lamp,shape)/(1+3*((x-lx)**2+(y-ly)**2)/radius**2);
}
