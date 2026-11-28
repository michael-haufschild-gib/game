import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
const material=imageStock(async key=>{
  const img=new Image();img.src=houseURL("app/circles/03-gluttony/hungry/art/"+key+".webp");await img.decode();return img;
});
export function stock(key){
  const art=material.get(key);
  if(!art)material.request(key);
  return art;
}
export function cutout(ctx,key,box){
  const art=stock(key);
  if(!art)return false;
  ctx.drawImage(art,...box);return true;
}
export function patch(c,vertices,fill,rim){
  c.beginPath();c.moveTo(...vertices[0]);
  for(const p of vertices.slice(1))c.lineTo(...p);
  c.closePath();c.fillStyle=fill;c.fill();
  if(rim){c.strokeStyle=rim;c.lineWidth=.95;c.stroke();}
}
export function cup(c,x,y,full){
  patch(c,[[x-8,y-2],[x-5,y+5],[x+5,y+5],[x+8,y-2]],"#806a55","#d9bd8b");
  oval(c,x,y-2,8.3,2.8,"#302c2a");
  if(full>.02)oval(c,x,y-2.1,6.7,1.7,"#c49155");
  stroke(c,[[x+5,y-1],[x+3,y+1],[x+4,y+4]],"#dbbd87",.95);
}
export function crust(c,x,y,wet,intact=true){
  c.save();c.translate(x,y);c.rotate(wet*.13);
  if(!intact||!cutout(c,"bread-fork",[-13,-5,27,10])){
    if(intact)stroke(c,[[-7,-.6],[1,0],[13,1]],"#aa9b81",2.3);
    patch(c,[[-12,-2],[-8,-6],[-2,-4],[1,-2],[-2,4],[-9,5]],"#a88457","#ddbb80");
  }
  if(wet)patch(c,[[-11,-3],[-7,-3],[-5,-.6],[-5,3],[-9,4],[-13,2]],"#805635");
  c.restore();
}
export function lid(c,x,y,angle,scale=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  if(!cutout(c,"stove-lid",[-31,-12,62,24])){
    oval(c,0,0,31,8,"#5b554a");stroke(c,[[-29,1],[-10,5],[8,6],[28,1]],"#aba084",1.8);
    stroke(c,[[-4,-4],[-2,-9],[3,-10],[5,-4]],"#b59a69",2.4);
  }
  c.restore();
}
