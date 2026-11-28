import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
import { stroke,oval } from "../../../cast/company/drawing.js";
import { fibres } from "./fibres.js";
const stock=imageStock(async key=>{const img=new Image();img.src=houseURL("app/circles/08-fraud/twodoors/art/"+key+".webp");await img.decode();return img;});
export function image(key){const art=stock.get(key);if(!art)stock.request(key);return art;}
export function cut(c,name,x,y,w,h){
  const art=image(name);if(!art)return false;
  c.drawImage(art,x,y,w,h);return true;
}
export function patch(c,pts,colour,rim){
  c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);
  c.closePath();c.fillStyle=colour;c.fill();
  if(rim){c.lineWidth=.85;c.strokeStyle=rim;c.stroke();}
}
export function note(c,x,y,w,h,ink="#b8a078"){
  patch(c,[[x,y+1],[x+w*.48,y-.4],[x+w,y+.9],[x+w-1,y+h],[x+w*.58,y+h-1],[x+1,y+h]],ink,"#695844");
  fibres(c,x,y,w,h);
  for(let j=0;j<4;j++)stroke(c,[[x+3,y+3+j*2.3],[x+w-4-(j%2)*3,y+3.5+j*2.3]],"#78674f",.64);
}
export function sigil(c,x,y,who,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(!who){
    stroke(c,[[-6,3],[-4,-4],[-1,2],[2,-4],[5,3]],"#733d2f",1.55);
  }else{
    for(const u of [-4.8,0,4.8]){oval(c,u,0,1.8,2.2,"#665a4a");oval(c,u,-.2,.78,1.2,"#c8ae83");}
  }
  c.restore();
}
export function wood(c,x,y,w,h){
  patch(c,[[x,y+2],[x+w-2,y],[x+w,y+h-1],[x+1,y+h]],"#504037","#9d805b");
  const timber=image("red-door");
  if(timber){
    const {width:sw,height:sh}=timber;
    c.save();c.clip();c.globalAlpha*=.58;
    c.drawImage(timber,sw*.3,sh*.59,sw*.37,sh*.18,x,y,w,h);c.restore();
  }
  for(let j=0;j<3;j++)stroke(c,[[x+2,y+2+j*h*.26],[x+w*.54,y+1+j*h*.24],[x+w-2,y+2+j*h*.26]],"#75614a",.62);
}
export function truss(c,x,y,a,portion=1){
  c.save();c.translate(x,y);c.rotate(a);const w=13+portion*5;
  patch(c,[[-w,-6],[-w+4,-10],[w-5,-8],[w,-3],[w-1,5],[w-5,8],[-w+3,7]],"#827145","#594633");
  for(let j=0;j<13;j++){const yy=-6+j*.9;stroke(c,[[-w-2+j%3,yy-1],[1,yy+Math.sin(j)*1.7],[w+2-j%4,yy-.45]],j%2?"#bba16a":"#99834f",.86);}
  for(const k of [-6,7])stroke(c,[[k-1,-8],[k+1,-1],[k-1,7]],"#544c40",2.2);
  c.restore();
}
