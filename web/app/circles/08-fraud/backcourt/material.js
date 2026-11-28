import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
const stock=imageStock(async key=>{
  const img=new Image();
  img.src=houseURL("assets/fraud/backcourt/"+key+".webp");await img.decode();return img;
});
export function piece(ctx,key,x,y,w,h) {
  const img=stock.get(key);
  if(img){ctx.drawImage(img,x,y,w,h);return true;}
  stock.request(key);return false;
}
export function timber(ctx,left,right,y,foot) {
  for(const x of [left+6,right-6]){
    stroke(ctx,[[x,y],[x-2,foot]],"#463e37",6);
    stroke(ctx,[[x+1,y+2],[x-1,foot]],"#9b815d",1);
  }
  stroke(ctx,[[left,y],[right,y-1]],"#695642",7);stroke(ctx,[[left,y-3],[right,y-4]],"#b49a72",1.4);
}
export function square(ctx,x,y) {
  if(piece(ctx,"rule",x-9,y-6,20,14))return;
  stroke(ctx,[[x-7,y-6],[x-7,y+5],[x+10,y+5]],"#bb9961",3.3);
}
export function sheet(ctx,left,top,width,height,colour="#d8c6a1") {
  polygon(ctx,[[left,top+1],[left+width*.31,top-.8],[left+width*.64,top+.7],[left+width,top],
    [left+width-1,top+height],[left+width*.82,top+height-1.3],[left+width*.45,top+height+.5],[left+.6,top+height-1.1]],colour,"#ae9473");
}
export function palm(ctx,at,direction) {
  oval(ctx,...at,4,2.1,"#c09e77");
  for(let i=0;i<3;i++)stroke(ctx,[[at[0]+direction,at[1]-.7+i*.7],[at[0]+direction*(4.9-i*.55),at[1]-1.7+i]],"#dbc4a1",.8);
}
export function tooth(ctx,x,y) {
  stroke(ctx,[[x-2,y],[x+2,y-2],[x+1,y+3]],"#e0cc9c",1.2);
}
