import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { stampCostume } from "../../../lighting/relighting/surface.js";

const stock=imageStock(async name=>{
  const img=new Image();img.src=houseURL("assets/actors/silvio-"+name+".webp");await img.decode();return img;
});
export const loadWardrobe=()=>Promise.all(["bare","cap","wrist","other-wrist"].map(stock.request));
function art(key) {
  const img=stock.get(key);
  if(!img)stock.request(key);
  return img;
}
function print(ctx,img,key,dest) {
  ctx.drawImage(img,...dest);
  stampCostume(ctx,"silvio",key,dest);
}
export function turnipCap(ctx,x,y,angle=0,flip=1) {
  const img=art("cap");
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flip,1);
  if(img)print(ctx,img,"cap",[-13,-10.4,25.4,16.9]);
  else {ctx.beginPath();ctx.moveTo(-13,3);ctx.lineTo(-4,-8);ctx.lineTo(11,-5);ctx.lineTo(8,0);ctx.closePath();ctx.fillStyle="#514334";ctx.fill();}
  ctx.restore();
}
export function profile(ctx,neck,angle) {
  const img=art("bare");
  if(!img)return false;
  ctx.save();ctx.translate(...neck);ctx.rotate(angle);print(ctx,img,"bare",[-10.4,-19.7,20.4,23.6]);ctx.restore();
  return true;
}
// Trimmed elbow seam and fingertips, measured in the 200px costume pieces.
const wrists={"wrist":[91,39,17,64,183],"other-wrist":[91,33,14,67,186]};
export function rolledWrist(ctx,from,to,far) {
  const key=far?"wrist":"other-wrist",img=art(key);
  if(!img)return false;
  const [width,ex,ey,fx,fy]=wrists[key];
  const [dx,dy]=[to[0]-from[0],to[1]-from[1]],hx=fx-ex,hy=fy-ey;
  const scale=Math.hypot(dx,dy)/Math.hypot(hx,hy);
  ctx.save();ctx.translate(...from);ctx.rotate(Math.atan2(dy,dx)-Math.atan2(hy,hx));
  ctx.scale(scale,scale);print(ctx,img,key,[-ex,-ey,width,200]);ctx.restore();
  return true;
}
