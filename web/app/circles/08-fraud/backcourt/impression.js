import { stroke } from "../../../cast/company/drawing.js";
import { sheet } from "./material.js";
const pictures=new WeakMap();
function plate(image) {
  let picture=pictures.get(image);
  if(picture)return picture;
  picture=document.createElement("canvas");picture.width=32;picture.height=12;
  const ctx=picture.getContext("2d"),ink=ctx.createImageData(32,12);
  for(const [i,deposit] of image.pixels.entries()) {
    const at=i*4;
    ink.data[at]=117;ink.data[at+1]=43;ink.data[at+2]=29;ink.data[at+3]=deposit;
  }
  ctx.putImageData(ink,0,0);pictures.set(image,picture);return picture;
}
// A pulled counterproof laid in the box {x,y,w,h}, with its perforated margin unless torn off.
export function pull(ctx,s,{x,y,w,h},margin=true) {
  sheet(ctx,x,y,w,h);
  if(s.ink)ctx.drawImage(plate(s.ink),x+2,y+.5,w-4,h-1.7);
  if(!margin)return;
  const split=x+w*.78;
  for(let line=y+1;line<y+h-1;line+=2.8)stroke(ctx,[[split,line],[split,line+.6]],"#876f58",.6);
  for(let i=0;i<3;i++)stroke(ctx,[[split+2,y+3+i*2],[x+w-2-i*.8,y+3.1+i*2]],"#8b7260",.55);
}
function cut(ctx,x,y,t,other) {
  if(!t)return;
  const heel=Math.min(1,t/.55);
  stroke(ctx,[[x,y],[x,y+heel*7]],"#963f30",1.55);
  if(t>.55)stroke(ctx,[[x,y+7],[x+8*(t-.55)/.45,y+7]],"#963f30",1.35);
  if(other && heel>.5)stroke(ctx,[[x+2,y+2],[x+2.3,y+heel*5]],"#8b4130",1.25);
}
export function original(ctx,s) {
  const visibility=bit=>s.signed&bit?1:s.striking===bit?s.stroke:0;
  ctx.save();
  ctx.globalAlpha=.78;
  sheet(ctx,880,278,70,32,"#cbb69a");
  ctx.restore();
  for(const [bit,x,y] of [[1,888,291],[2,935,285]])cut(ctx,x,y,visibility(bit),bit===2);
  for(let x=881;x<948;x+=9)stroke(ctx,[[x,306],[x+4,305.8]],"#9b8574",.55);
}
