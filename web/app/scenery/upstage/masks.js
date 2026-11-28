import { rawToWorldY } from "../plates/registration.js";
import { reaches } from "./rivers.js";

const width=480,height=270;
const registered=new Map();
export function waterContours(scene) {
  if(registered.has(scene))return registered.get(scene);
  const contours=(reaches.get(scene)??[]).map(outline=>outline.map(([x,y])=>[x*2,rawToWorldY(scene,x*2,y*2)]));
  registered.set(scene,contours);
  return contours;
}
function paintReach(ctx,points) {
  const rows=points.map(point=>point[1]);
  const far=Math.min(...rows),near=Math.max(...rows);
  const depth=ctx.createLinearGradient(0,far,0,near);
  depth.addColorStop(0,"rgb(255,12,0)");depth.addColorStop(1,"rgb(255,248,0)");
  ctx.fillStyle=depth;
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.fill();
}

// Two adjacent calibrated masks occupy a single sampler, matching the pair
// of photographic textures. Uploads are needed only when the pair changes.
export function maskPair() {
  const image=document.createElement("canvas");image.width=width*2;image.height=height;
  const ink=image.getContext("2d",{alpha:false});
  let pair=-1;
  return {image,update(index) {
    if(index===pair)return false;
    pair=index;
    ink.fillStyle="#000";ink.fillRect(0,0,image.width,height);
    for(const side of [0,1]) {
      const scene=Math.min(63,index+side);
      ink.save();ink.translate(side*width,0);ink.scale(.5,.5);
      for(const outline of waterContours(scene))paintReach(ink,outline);
      ink.restore();
    }
    return true;
  }};
}
