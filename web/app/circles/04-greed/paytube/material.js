import { stroke,oval } from "../../../cast/company/drawing.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
import { wick } from "../../../engine/wicks.js";

const store=imageStock(async key=>{
  const img=new Image();img.src=houseURL("app/circles/04-greed/paytube/art/"+key+".webp");await img.decode();return img;
});
export function fabric(key){
  const img=store.get(key);
  if(!img)store.request(key);
  return img;
}
export function paper(c,key,box){
  const img=fabric(key);
  if(!img)return false;
  c.drawImage(img,...box);return true;
}
export function shape(c,points,colour,edge){
  c.beginPath();c.moveTo(...points[0]);
  for(const a of points.slice(1))c.lineTo(...a);
  c.closePath();c.fillStyle=colour;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=.85;c.stroke();}
}
export function brass(c,pts,width=2.5){
  stroke(c,pts,"#42342e",width+1.25);stroke(c,pts,"#ab8552",width);
  stroke(c,pts.map(([x,y])=>[x-.4,y-.65]),"#e3c28a",.62);
}
export function cup(c,x,y,r=8){
  shape(c,[[x-r,y-2],[x-r*.6,y+3],[x+r*.45,y+4],[x+r,y-2]],"#84715b","#ad946f");
  oval(c,x,y-2,r,1.95,"#3c332f");stroke(c,[[x-r+1,y-1],[x-1,y],[x+r-1,y-2]],"#d0b588",.9);
}
export function earnedDish(c,p,s){
  c.save();c.translate(p.x,p.y);c.rotate(-.12+s.metal*.12-s.wood*.15);
  shape(c,[[-14,-1],[-9,4],[3,6],[10,3],[14,-1]],"#6c5b47","#e1c7a0");
  const well=c.createRadialGradient(4,.5,.6,-.5,-1,13);
  well.addColorStop(0,"#362c26");well.addColorStop(.64,"#685442");well.addColorStop(.88,"#a28663");well.addColorStop(1,"#504237");
  oval(c,0,-1,14,4.8,"#604e3a");oval(c,0,-1.35,12.5,3.65,well);
  stroke(c,[[-11,-2],[-6,-3.8],[3,-4.1],[9,-2.8]],"#d1af80",.8);
  stroke(c,[[-8,-.2],[-6,.5],[-2,.9]],"#8b7253",.58);
  c.restore();
}
export function light(c,x,y,power=1){
  if(power<.05)return;
  wick(c,x,y-2,124,.74*power,power);
  const g=c.createRadialGradient(x,y,0,x,y,15*power);
  g.addColorStop(0,"rgba(239,169,85,.40)");g.addColorStop(1,"rgba(210,116,51,0)");
  c.fillStyle=g;c.fillRect(x-15,y-15,30,30);
  shape(c,[[x-1.7,y+1],[x-.9,y-3],[x+.8,y-6*power],[x+2,y-.5]],"#f9d49d");
}
export function candle(c,x,y,power,hood){
  stroke(c,[[x,y-6],[x,y+5]],"#bd9c71",3.7);
  cup(c,x,y+6,4);light(c,x,y-6,power);
  if(hood){
    brass(c,[[x-6,y+5],[x-5,y-10],[x,y-13],[x+5,y-10],[x+6,y+5]],1.2);
    shape(c,[[x-5,y+3],[x-4,y-8],[x-1.7,y-10],[x-2,y+3]],"#82785b");
  }
}
export function round(c,p,i){
  c.save();c.translate(p.x,p.y);c.rotate(p.angle??0);
  oval(c,0,0,5.4,4.6,i?"#887f71":"#99633e");
  oval(c,-.4,-.4,4.5,3.8,i?"#c8c1a8":"#c68755");
  if(!i)stroke(c,[[-1,2],[.5,-1],[-2,-2],[1,-1],[2,-4],[1.5,-.4],[3,1]],"#5c3e2e",.82);
  else stroke(c,[[-3,2],[1,-2],[3,-2]],"#656259",1.1);
  c.restore();
}
