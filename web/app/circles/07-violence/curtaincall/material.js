import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
import { stroke } from "../../../cast/company/drawing.js";
const stock=imageStock(async key=>{const image=new Image();image.src=houseURL("app/circles/07-violence/curtaincall/art/"+key+".webp");await image.decode();return image;});
export function paper(ctx,name,x,y,w,h){
  const image=stock.get(name);
  if(image){ctx.drawImage(image,x,y,w,h);return true;}
  stock.request(name);return false;
}
export function beam(ctx,points,w=3.5){
  stroke(ctx,points,"#3b302b",w+1.7);
  stroke(ctx,points,"#96765a",w);
  stroke(ctx,points.map(([x,y])=>[x-.4,y-.8]),"#c0a17b",.74);
}
export function belt(ctx,points){
  stroke(ctx,points,"#3d302c",3.3);stroke(ctx,points,"#957c5c",1.8);
}
export function coil(ctx,x,y,long=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.22);
  for(let i=0;i<4;i++){
    ctx.beginPath();ctx.ellipse(i*1.4,0,6.5-i*.28,long?11-i*.35:3.9-i*.29,.05*i,0,Math.PI*2);
    ctx.strokeStyle=i%2?"#b39769":"#6b573e";ctx.lineWidth=1.8;ctx.stroke();
  }
  ctx.restore();
}
export function polygon(ctx,points,colour,edge){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=colour;ctx.fill();
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.8;ctx.stroke();}
}
export function waterline(ctx,x,y,w){
  stroke(ctx,[[x,y],[x+w*.18,y+.5],[x+w*.31,y-.3],[x+w*.63,y+.4],[x+w,y]],"#bb9f89",1.15);
}
