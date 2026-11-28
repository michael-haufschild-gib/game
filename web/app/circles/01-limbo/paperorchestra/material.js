import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
import { oval,stroke } from "../../../cast/company/drawing.js";

import { sections,voice } from "./geometry.js";
const stock=imageStock(async key=>{
  const img=new Image();img.src=houseURL("app/circles/01-limbo/paperorchestra/art/"+key+".webp");
  await img.decode();return img;
});
const coats=["#c4a97b","#967950","#b9b09a","#8c5e51","#a78b62","#8c9284"];
export function cut(ctx,points,face,edge){
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.fillStyle=face;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke();
}
function instrument(ctx,i){
  if(i<2){oval(ctx,2,-6,2.3,3,"#925c39");stroke(ctx,[[1,-4],[3,-11],[5,-13]],"#513d30",1);}
  if(i===2||i===3)stroke(ctx,[[4,-10],[-3,-2],[-1,-1]],"#7d5830",1.4);
  if(i===4){oval(ctx,3,-6,2.5,2.4,"#946b3d");stroke(ctx,[[3,-5],[5,-10]],"#dbb77e",1.2);}
  if(i===5)cut(ctx,[[-3,-6],[3,-7],[4,-3],[-2,-2]],"#bd9b6e","#674a35");
}
const plates=new Map();
function inkBlock(img,number){
  if(plates.has(number))return plates.get(number);
  const c=globalThis.document?.createElement("canvas");
  if(!c)return img;
  c.width=img.width;c.height=img.height;
  const ink=c.getContext("2d");ink.drawImage(img,0,0);
  ink.globalCompositeOperation="source-in";ink.fillStyle="#493c34";ink.fillRect(0,0,c.width,c.height);
  plates.set(number,c);return c;
}
export function impressedPlayer(ctx,number,x,y,scale){
  const key=sections[voice(number)],img=stock.get(key);
  if(!img){stock.request(key);return false;}
  const h=17+number%3,w=h*img.width/img.height;
  ctx.save();ctx.translate(x,y);ctx.rotate(-.1);
  ctx.scale(number===8?-scale:scale,scale);
  ctx.drawImage(inkBlock(img,number),-w*.5,-h,w,h);ctx.restore();return true;
}
export function musician(ctx,number,position,standing,lean=0,scale=1){
  const [x,y]=position;
  if(standing<.01)return;
  const type=voice(number);
  ctx.save();ctx.translate(x,y);ctx.rotate(lean);
  ctx.scale(number===8?-scale:scale,scale*(.13+standing*.87));
  const img=stock.get(sections[type]);
  if(img){
    const h=17+number%3,w=h*img.width/img.height;
    ctx.drawImage(img,-w*.5,-h,w,h);
  }else{
    stock.request(sections[type]);
    cut(ctx,[[-3,0],[-1,-10],[3,-11],[4,-1]],coats[type],"#6c533f");
    oval(ctx,.5,-13.3,2.15,2.9,"#dfc59b");
    stroke(ctx,[[-3,-6],[0,-7],[4,-5]],"#e1c69b",1.1);instrument(ctx,type);
  }
  ctx.restore();
}
