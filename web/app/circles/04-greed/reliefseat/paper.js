import { houseURL } from "../../../boot/paths.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
const stock=new Map();
export function paper(ctx,key,x,y,w,h){
  if(!stock.has(key) && typeof Image!=="undefined"){
    const card=new Image();
    card.src=houseURL("app/circles/04-greed/reliefseat/art/"+key+".webp");stock.set(key,card);
  }
  const card=stock.get(key);
  if(card?.complete && card.naturalWidth)ctx.drawImage(card,x,y,w,h);
}
export function plank(ctx,points,width=4){
  stroke(ctx,points,"#352c25",width+2);
  stroke(ctx,points,"#786145",width);
  stroke(ctx,points.map(([x,y])=>[x-.2,y-1]),"#b19869",1);
}
export function stud(ctx,x,y,size=1){
  oval(ctx,x,y,3.6*size,3.4*size,"#393332");oval(ctx,x-.7,y-.8,2.6*size,2.5*size,"#bfa776");
  stroke(ctx,[[x-1.5,y],[x+.5,y-1.5]],"#705d43",1);
}
export function ticket(ctx,x,y,privateFare=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(privateFare?-.13:.15);
  ctx.fillStyle=privateFare?"#b5aa84":"#a9b6a3";ctx.fillRect(-7,-4,13,9);
  stroke(ctx,[[-6,-2],[2,-2]],"#756551",.8);
  if(!privateFare)oval(ctx,2,1,1.7,1.5,"#5d6454");ctx.restore();
}
