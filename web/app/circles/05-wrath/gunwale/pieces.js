import { houseURL } from "../../../boot/paths.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
const stock=new Map();
export const clamp=t=>Math.min(1,Math.max(0,t));
export const mix=(a,b,t)=>a+(b-a)*t;
export function image(name){
  if(!stock.has(name)&&typeof Image!=="undefined"){
    const image=new Image();image.src=houseURL("app/circles/05-wrath/gunwale/art/"+name+".webp");stock.set(name,image);
  }
  const ready=stock.get(name);return ready?.complete&&ready.naturalWidth?ready:null;
}
export function piece(ctx,name,x,y,w,h){
  const art=image(name);if(!art)return false;
  ctx.drawImage(art,x,y,w,h);return true;
}
export function pin(s,x,y){
  return [x+s.slide,377+.16*(s.tail-369)+6.4*s.water+s.heel*(x+34)+y];
}
export function fish(c,x,y,size,angle,face){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(face*size,size);
  c.fillStyle="#9f9f88";c.beginPath();c.moveTo(-5,0);c.lineTo(-10,-3.2);c.lineTo(-9,3.6);c.closePath();c.fill();
  oval(c,0,0,6.9,2.8,"#aaad96");stroke(c,[[-5,.7],[0,1.7],[5,.6]],"#d2cbaa",.8);
  stroke(c,[[-1,-2],[1,-3.5],[4,-2]],"#737b6a",1);oval(c,4.2,-.5,.8,.8,"#292b29");c.restore();
}
export function creel(c,x,y,full){
  if(full&&piece(c,"creel",x-17,y-8,35,30))return;
  c.save();c.translate(x,y);
  stroke(c,[[-11,4],[-9,-6],[-4,-12],[4,-13],[10,-8],[12,4]],"#b49967",2.1);
  for(let i=0;i<6;i++){const dx=-12+i*5;stroke(c,[[dx,2],[dx*.9,13],[dx*.81,18]],"#9a8055",1.7);}
  for(const yy of [4,8,13,17])stroke(c,[[-13+yy*.13,yy],[0,yy+3],[13-yy*.13,yy+.5]],"#ab9364",1.7);
  oval(c,0,2.5,13,2.3,"#342f26");stroke(c,[[-13,2],[0,5],[13,2]],"#bea371",1.6);
  c.restore();
}
export function cover(c,[x,y],angle=0){
  c.save();c.translate(x,y);c.rotate(angle);
  stroke(c,[[-9,-1],[9,1]],"#563e2f",7);stroke(c,[[-8,-3],[9,-1]],"#ba9564",2.5);
  for(const dx of [-6,0,6])stroke(c,[[dx,1],[dx,4]],"#b59058",2.8);
  c.restore();
}
export function pad(c,[x,y],wet){
  c.save();c.translate(x,y);c.rotate(-.24);
  stroke(c,[[-7,-2],[7,1]],wet?"#878d82":"#bbb5a4",6.2);
  stroke(c,[[-5,-3],[-5,1]],"#d5c9b4",1.3);stroke(c,[[-2,-3],[-2,2]],"#b8ac94",1.4);c.restore();
}
