import { oval,stroke } from "../../../cast/company/drawing.js";
import { piece } from "./stock.js";

export function bowl(ctx,x,y,blue=false,used=false,width=25){
  const h=width*.49;
  ctx.save();ctx.translate(x,y);
  if(!blue || !piece(ctx,"swallow-dish",-width/2,-h*.65,width,h)){
    ctx.beginPath();ctx.moveTo(-width/2,-h*.37);
    ctx.bezierCurveTo(-width*.45,h*.22,-width*.20,h*.32,-width*.18,h*.39);
    ctx.lineTo(width*.17,h*.39);ctx.quadraticCurveTo(width*.41,h*.18,width/2,-h*.37);
    ctx.fillStyle=blue?"#a5b3a0":"#a89772";ctx.fill();
    oval(ctx,0,-h*.37,width*.5,h*.17,"#d4c9a9");
    oval(ctx,0,-h*.37,width*.43,h*.11,blue?"#747f78":"#82735f");
    stroke(ctx,[[-width*.27,1],[-width*.1,2],[0,-1]],blue?"#46677f":"#d4c9af",1);
  }
  if(used){
    ctx.beginPath();ctx.ellipse(0,-h*.36,width*.38,h*.105,-.02,.4,5.71);
    ctx.strokeStyle="#83522d";ctx.lineWidth=1.9;ctx.stroke();
    stroke(ctx,[[width*.21,-h*.37],[width*.19,-h*.2]],"#9b713d",1.5);
  }
  ctx.restore();
}
export function fever(ctx,x,y){
  if(piece(ctx,"fever-cup",x-7,y-8,14,10))return;
  oval(ctx,x,y-2,6,3.7,"#926e50");oval(ctx,x,y-4,6,1.5,"#bb9570");
  stroke(ctx,[[x+4,y-4],[x+8,y-4],[x+7,y],[x+4,y]],"#8c6e52",1.5);
}
export function wicker(ctx,x,y){
  for(const dx of [-7,0,7])fever(ctx,x+dx,y+1-Math.abs(dx)*.2);
  stroke(ctx,[[x-13,y-8],[x-10,y+4],[x+9,y+4],[x+14,y-8]],"#7b5b36",2.6);
  for(let i=0;i<4;i++)stroke(ctx,[[x-12+i*.4,y-4+i*2],[x+11-i*.3,y-5+i*2]],"#b8935f",1);
  stroke(ctx,[[x-13,y-7],[x-9,y-16],[x+7,y-17],[x+13,y-7]],"#927047",1.7);
}
export function dent(ctx,x,y,r,angle,small=false){
  ctx.save();ctx.translate(x,y);ctx.scale(1,.42);
  ctx.beginPath();ctx.arc(0,0,r,angle+(small?0:.38),angle+Math.PI*2-.1);
  ctx.strokeStyle=small?"#744b3b":"#7a6e50";ctx.lineWidth=2.6;ctx.stroke();ctx.restore();
}
