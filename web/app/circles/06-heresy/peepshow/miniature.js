import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { oval,stroke } from "../../../cast/company/drawing.js";

const paintings=imageStock(async name=>{
  const image=new Image();
  image.src=houseURL("assets/peepshow/"+name+".webp");
  await image.decode();return image;
});
function flat(ctx,name,x,y,w,h) {
  const image=paintings.get(name);
  if(image)ctx.drawImage(image,x,y,w,h);
  else paintings.request(name);
}
function sleeve(ctx) {
  ctx.moveTo(71,38);ctx.lineTo(82,32);ctx.lineTo(134,16);ctx.lineTo(134,88);
  ctx.lineTo(108,86);ctx.lineTo(77,68);ctx.closePath();
}
function councillor(ctx,x,t) {
  const portrait=paintings.get("councillor");
  if(!portrait){paintings.request("councillor");return;}
  ctx.save();ctx.translate(x-8,25-33);ctx.scale(.165,.165);
  ctx.save();ctx.beginPath();ctx.rect(0,0,134,200);sleeve(ctx);ctx.clip("evenodd");
  ctx.drawImage(portrait,0,0,134,200);ctx.restore();
  ctx.translate(72,41);
  const cam=(1-Math.cos(t*.71))*.5;
  ctx.rotate(1.56*cam*cam);ctx.translate(-72,-41);
  ctx.beginPath();sleeve(ctx);ctx.clip();ctx.drawImage(portrait,0,0,134,200);
  ctx.restore();
}
function figures(ctx,s,t) {
  const roll=.018*Math.sin(t*.74)+s.angle*.11;
  ctx.save();ctx.translate(s.boat,24);ctx.rotate(roll);
  flat(ctx,"boat",-47,-1,100,16);ctx.restore();
  councillor(ctx,s.passenger,t);
  const breathe=Math.sin(t*.89),reach=1.3*Math.sin(t*.81+.7);
  ctx.save();ctx.translate(s.hands[0],68);ctx.rotate(-.08+breathe*.032);
  flat(ctx,"adult-hand",-5.5,-24-reach,11,27);ctx.restore();
  ctx.save();ctx.translate(s.hands[1],69);ctx.rotate(.14-.04*breathe);
  flat(ctx,"small-hand",-4,-19+reach,8.6,22);ctx.restore();
}
function post(ctx,s) {
  ctx.fillStyle="#473730";ctx.fillRect(0,35,130,6);
  ctx.fillStyle="#bc9270";ctx.fillRect(0,35,130,1.3);
  ctx.fillStyle="#3c302a";ctx.fillRect(53,40,24,31);
  ctx.fillStyle="#896c4a";ctx.fillRect(53,40,1.4,31);
  stroke(ctx,[[55,42],[60,46],[59,62],[63,68]],"#66533f",1);
  // The post is on the opening plane. Only the recessed sleepers and the
  // two sets of fingers move sideways when the viewer changes mark.
  const nail=102+(s.eye-838)*.31;
  oval(ctx,nail,36,1.3,.8,"#d0b788");
}
export function miniature(ctx,s,time) {
  ctx.save();ctx.translate(772,245);ctx.scale(1.28,.88);
  ctx.beginPath();ctx.rect(0,0,129,69);ctx.clip();
  const light=ctx.createLinearGradient(0,1,54,86);
  light.addColorStop(0,"#ab9181");light.addColorStop(.5,"#847267");light.addColorStop(1,"#514c49");
  ctx.fillStyle=light;ctx.fillRect(0,0,129,69);
  figures(ctx,s,time);post(ctx,s);
  ctx.restore();
  flat(ctx,"frame",724,187,251,151);
}
