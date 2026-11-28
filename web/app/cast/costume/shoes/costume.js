import { oval,stroke } from "../../company/drawing.js";
import { shoeArt } from "./paint.js";

const silk=["#d5b382","#844c40","#b08a80"];
function shoe(ctx,p,img) {
  if(img) {
    ctx.drawImage(img,p.i*128,0,128,96,0,-p.height,p.width,p.height);
    return;
  }
  ctx.fillStyle=silk[p.i];ctx.strokeStyle="#8d735f";ctx.lineWidth=.8;
  const w=p.width,h=p.height;ctx.beginPath();ctx.moveTo(w*.05,-h*.89);
  ctx.quadraticCurveTo(w*.31,-h*.46,w*.46,-h*.53);ctx.quadraticCurveTo(w*.67,-h*.4,w,-h*.09);
  ctx.quadraticCurveTo(w*.69,h*.03,w*.47,-h*.08);ctx.lineTo(w*.18,-h*.4);
  ctx.lineTo(w*.14,-h*.03);ctx.lineTo(w*.08,0);ctx.lineTo(w*.07,-h*.43);
  ctx.closePath();ctx.fill();ctx.stroke();
  oval(ctx,w*.55,-h*.37,2.1,1.6,"#cfbba1");
}
export function courtPair(ctx,p) {
  const img=shoeArt("court-slippers");
  ctx.save();ctx.translate(p.x+p.width*.36,p.y-2.2);ctx.scale(.87,.91);
  shoe(ctx,p,img);ctx.restore();
  ctx.save();ctx.translate(p.x,p.y);
  const raised=(p.read ? .34 : 0)+p.lift*.63;
  ctx.rotate(-raised);shoe(ctx,p,img);
  if(p.read || p.lift>.35) {
    stroke(ctx,[[p.width*.44,-1],[p.width*.59,-1]],"#e2cfab",1.6);
    stroke(ctx,[[p.width*.52,-2],[p.width*.54,-.1]],"#493e35",.8);
  }
  ctx.restore();
}
