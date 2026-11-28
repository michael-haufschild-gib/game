import { beamAt } from "../../lighting/projection.js";
import { drawReadingLight } from "../../circles/06-heresy/chapel-air/canvas-light.js";
import { throughFerry } from "./ferry-mask.js";

const cache=new WeakMap(),fitted=new Map();
const side=128,extent=2.30;

function gel(tint){
  return [Math.round(192+60*tint),Math.round(217-58*tint),Math.round(231-165*tint)];
}
function press(lamp,shape,tint){
  const card=document.createElement("canvas");
  card.width=side;card.height=side;
  const c=card.getContext("2d"),ink=c.createImageData(side,side),colour=gel(tint);
  const scale=lamp[2]*extent*2/side;
  for(let v=0;v<side;v++)for(let u=0;u<side;u++){
    const x=(u+.5-side*.5)*scale,y=(v+.5-side*.5)*scale;
    const distance=Math.hypot(x,y)/lamp[2];
    const edge=Math.min(1,Math.max(0,(extent-distance)/.55));
    const pass=beamAt(lamp[0]+x,lamp[1]+y,lamp,shape);
    const at=4*(v*side+u);
    ink.data.set(colour,at);
    ink.data[at+3]=Math.round(250*edge*pass/(1+3*distance*distance));
  }
  c.putImageData(ink,0,0);
  return card;
}
function impression(lamp,shape,tint){
  if(cache.has(shape))return cache.get(shape);
  // The raster resolves a fraction of a degree at its circumference. A
  // travelling hood with a steady angle reuses its gel at every position.
  const angle=Math.atan(shape[2]),key=[Math.round(lamp[2]),Math.round(tint*255),
    Math.round(shape[0]*2),Math.round(shape[1]*2),Math.round(angle*160),Math.round(shape[3]*640)].join("/");
  let stock=fitted.get(key);
  if(!stock){
    stock=press(lamp,shape,tint);
    if(fitted.size>=32)fitted.delete(fitted.keys().next().value);
    fitted.set(key,stock);
  }
  cache.set(shape,stock);return stock;
}
function diffuse(c,lamp,tint){
  const [x,y,r]=lamp,colour=gel(tint).join(",");
  const light=c.createRadialGradient(x,y,0,x,y,r*extent);
  for(const d of [0,.21,.45,.75,1,1.45,1.95,extent]){
    const k=Math.min(1,(extent-d)/.55)/(1+3*d*d);
    light.addColorStop(d/extent,"rgba("+colour+","+k+")");
  }
  c.fillStyle=light;c.fillRect(x-r*extent,y-r*extent,2*r*extent,2*r*extent);
}
export function expose(c,{lamp,flame,shape}){
  if(shape?.ferry){throughFerry(c,{lamp,shape},()=>diffuse(c,lamp,flame));return;}
  if(shape?.shaft){drawReadingLight(c,{lamp,shape});return;}
  if(!shape?.[3]){diffuse(c,lamp,flame);return;}
  const [x,y,r]=lamp,half=r*extent;
  c.drawImage(impression(lamp,shape,flame),x-half,y-half,2*half,2*half);
}
