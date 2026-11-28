import { loadPropPicture,propPicture } from "../../scenery/plates/prop-picture.js";
import { bedExposure } from "./mouths.js";

export const tile=202;
const prints=new Map();
const names=["soot-and-firebrick","firebox-iron"];
let loading;
export function loadMouthMaterials(){
  if(loading)return loading;
  loading=Promise.all(names.map(loadPropPicture)).then(parts=>{
    if(parts.some(part=>!part)){loading=undefined;return false;}
    return true;
  });
  return loading;
}

function paper(m){
  if(!prints.has(m.slot)){
    const surface=document.createElement("canvas");
    surface.width=m.w;surface.height=m.h;
    prints.set(m.slot,surface.getContext("2d"));
  }
  return prints.get(m.slot);
}
function masonry(ctx,m,stock,heat){
  ctx.globalCompositeOperation="copy";
  ctx.drawImage(stock,256*m.lining,0,256,256,0,0,m.w,m.h);
  const [x,y,w,h]=m.fuel;
  const glow=bedExposure(heat.bedPower);
  const px=x+heat.cx*w,py=y+heat.cy*h;
  ctx.save();ctx.translate(px,py);ctx.scale(w,h);
  const bounce=ctx.createRadialGradient(0,0,0,0,0,1.12);
  // Soot reflects little light. Multiplying the incident tint by the
  // original masonry preserves its black pores even beside a white flame.
  bounce.addColorStop(0,`rgb(${108+147*glow} ${110+84*glow} ${113-19*glow})`);
  bounce.addColorStop(.57,`rgb(${108+101*glow} ${110+31*glow} ${113-27*glow})`);
  bounce.addColorStop(1,"rgb(108 110 113)");
  ctx.globalCompositeOperation="multiply";ctx.fillStyle=bounce;
  ctx.fillRect(-px/w,-py/h,m.w/w,m.h/h);ctx.restore();
}
export function printGas(ctx,m,gas){
  const iron=propPicture(names[1]);
  if(!iron || !gas)return false;
  ctx.drawImage(gas,...m.fuel);
  ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(iron,m.slot*tile,0,m.w,m.h,0,0,m.w,m.h);
  return true;
}
function ironwork(ctx,m,iron,heat){
  const ox=m.slot*tile;
  ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(iron,ox,0,m.w,m.h,0,0,m.w,m.h);
  ctx.globalCompositeOperation="source-over";
  // A photograph carries the copper's original reflected amber. Remove its
  // direct component in the cold state, retaining the engraved silhouette.
  ctx.drawImage(iron,ox,2*tile,m.w,m.h,0,0,m.w,m.h);
  ctx.globalAlpha=bedExposure(heat.bedPower);
  ctx.drawImage(iron,ox,tile,m.w,m.h,0,0,m.w,m.h);ctx.globalAlpha=1;
}
export function drawMouth(ctx,m,gas,heat){
  const stock=propPicture(names[0]),iron=propPicture(names[1]);
  if(!stock||!iron)return false;
  const layer=paper(m);
  masonry(layer,m,stock,heat);
  layer.globalCompositeOperation="screen";
  if(gas)layer.drawImage(gas,...m.fuel);
  ironwork(layer,m,iron,heat);
  ctx.save();ctx.transform(1,m.shear,0,1,m.x,m.y);
  ctx.drawImage(layer.canvas,0,0,m.width,m.height);ctx.restore();
  return true;
}
