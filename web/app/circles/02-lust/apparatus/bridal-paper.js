import { propPicture } from "../../../scenery/plates/prop-picture.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { path } from "../../../scenery/kit/material.js";

const hem=[[-23,-8],[-19,-10],[11,-13],[20,-17],[20,6],[14,8],[-20,12]];
export const hemDistance=([x,y])=>polygonDistance(x,y,hem);

function boundary(points){
  const shape=new Path2D();
  shape.moveTo(...points[0]);
  for(const p of points.slice(1))shape.lineTo(...p);
  shape.closePath();return shape;
}
export function kerchief(ctx){
  const sheet=propPicture("lucias-kerchief"),shape=boundary(hem);
  ctx.save();
  if(sheet)ctx.drawImage(sheet,-24,-18,45,31);
  else path(ctx,shape,"#d9c9b1","#a48875");
  ctx.restore();
}

export function bridalChest(ctx){
  const chest=propPicture("bridal-chest");
  if(!chest)return false;
  ctx.drawImage(chest,-24,-17,47,31);return true;
}

export function weddingSail(ctx,points){
  const sail=propPicture("bridal-sail");
  if(!sail)return false;
  const [a,b,c,d]=points;
  const top=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
  const dx=c[0]-d[0],dy=c[1]-d[1];
  const left=top[0]-.515*dx,high=top[1]-.515*dy;
  ctx.save();ctx.transform(dx,dy,d[0]-left,d[1]-high,left,high);
  ctx.drawImage(sail,0,0,1,1);ctx.restore();
  return true;
}

export function clothInHand(ctx,room){
  if(room.scene!==11 || !room.complete || !room.showMara)return;
  const a=room.action,fromHand=a?.propId===3 && a.phase==="withdraw";
  ctx.save();
  if(fromHand){
    ctx.translate(a.handWorldX-room.origin,a.handY+2);ctx.rotate(-room.facing*.65);
    ctx.scale(.44+.24*(1-a.progress),.67);
  }else{
    ctx.translate(room.actorX-room.facing*1.3,room.floorY-36);
    ctx.rotate(room.facing*.70);ctx.scale(.19,.32);
  }
  kerchief(ctx);ctx.restore();
}
