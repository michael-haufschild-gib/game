import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { oval,stroke } from "../../company/drawing.js";

async function openShoe(key) {
  const img=new Image();img.src=houseURL("assets/props/"+key+".webp");await img.decode();return img;
}
const art=imageStock(openShoe);
export function shoeArt(key) {
  const sheet=art.get(key);
  if(!sheet)art.request(key);
  return sheet;
}
function substitute(ctx) {
  ctx.fillStyle="#8e614a";ctx.strokeStyle="#cfaa78";ctx.lineWidth=.8;
  ctx.beginPath();ctx.moveTo(-12,-9);ctx.quadraticCurveTo(-6,-5,0,-8);
  ctx.bezierCurveTo(4,-6,3,-4,10,-3);ctx.quadraticCurveTo(17,0,8,0);
  ctx.lineTo(-12,0);ctx.closePath();ctx.fill();ctx.stroke();
}
function packing(ctx,part) {
  ctx.fillStyle=part==="slip"?"#b4bbae":"#ddc9a6";
  ctx.beginPath();ctx.moveTo(-8,-7);ctx.lineTo(-10,-16);ctx.lineTo(-5,-17);
  ctx.quadraticCurveTo(-3,-15,-1,-16);ctx.lineTo(-2,-7);ctx.fill();
  if(part==="slip")stroke(ctx,[[-8,-13],[-4,-14]],"#716658",1);
}
export function paintedShoe(ctx,p) {
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
  if(p.packed)packing(ctx,p.part);
  const img=shoeArt(p.side==="left"?"lucias-left-shoe":"lucias-work-shoe");
  if(img)ctx.drawImage(img,-13,-10,27,10.4);else substitute(ctx);
  ctx.restore();
}
export function linenPair(ctx,p) {
  ctx.save();ctx.translate(p.x,p.y);
  ctx.fillStyle="#a29279";ctx.strokeStyle="#baa98e";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-25,-1);ctx.quadraticCurveTo(-23,-11,-15,-12);
  ctx.lineTo(-5,-9);ctx.quadraticCurveTo(10,-15,19,-7);
  ctx.lineTo(25,-3);ctx.lineTo(21,0);ctx.quadraticCurveTo(0,3,-25,-1);
  ctx.fill();ctx.stroke();
  stroke(ctx,[[-10,-10],[-6,-3],[-4,1]],"#614d3a",1.3);
  stroke(ctx,[[-7,-6],[1,-11],[4,-11],[0,-7],[-7,-6],[-13,-11]],"#dfbd8c",1.2);
  oval(ctx,-7,-6,1.9,1.4,"#75593a");ctx.restore();
}
