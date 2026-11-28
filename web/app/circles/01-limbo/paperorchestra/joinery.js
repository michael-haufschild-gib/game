import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";

// Timber from the same gallery and from the carpenter's downstream crate.
const paths={pocket:"assets/props/seating-undercroft.webp",tread:"app/circles/07-violence/curtaincall/art/lid.webp"};
const stock=imageStock(async key=>{
  const image=new Image();image.src=houseURL(paths[key]);await image.decode();return image;
});
function grain(key){
  const img=stock.get(key);
  if(!img)stock.request(key);
  return img;
}
export function linePocket(ctx){
  const img=grain("pocket");
  if(!img)return;
  ctx.save();ctx.beginPath();ctx.moveTo(742,425);ctx.lineTo(810,411);
  ctx.lineTo(810,466);ctx.lineTo(746,474);ctx.closePath();ctx.clip();
  ctx.drawImage(img,15,2,225,200,741,407,70,68);
  const shade=ctx.createLinearGradient(760,416,773,473);
  shade.addColorStop(0,"rgba(26,21,22,.78)");shade.addColorStop(1,"rgba(30,22,22,.48)");
  ctx.fillStyle=shade;ctx.fillRect(739,406,74,70);ctx.restore();
}
export function treadGrain(ctx,x,y){
  const img=grain("tread");
  if(!img)return;
  ctx.save();ctx.translate(x,y);
  ctx.rotate(Math.atan2(409-y,810-x));
  ctx.drawImage(img,8,21,303,25,0,-3,66.7,8);
  ctx.restore();
}
