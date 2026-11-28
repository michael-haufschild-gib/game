import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
const images=imageStock(async name=>{
  const image=new Image();image.src=houseURL("app/circles/07-violence/ashboard/art/"+name+".webp");await image.decode();return image;
});
const source={
  "boy-head":[68,5,495,574], "boy-coat":[694,1,482,588],
  "worker-head":[39,598,546,636], "worker-coat":[681,599,505,651],
  "boy-cloth":[863,243,58,145],"worker-cloth":[874,790,60,145],
};
export function garment(c,key,x,y,w,h){
  const img=images.get("two-workers");
  if(!img){images.request("two-workers");return false;}
  const [l,t,width,height]=source[key],scale=img.naturalWidth/1254;
  c.drawImage(img,l*scale,t*scale,width*scale,height*scale,x,y,w,h);return true;
}
export function joint(a,b,length,side){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
  const bend=Math.sqrt(Math.max(0,length*length-d*d/4))*side;
  return [(a[0]+b[0])/2-dy*bend/d,(a[1]+b[1])/2+dx*bend/d];
}
export function hand(c,p,angle,color){
  c.save();c.translate(...p);c.rotate(angle);oval(c,0,0,3.2,1.75,color);
  for(const y of [-.7,.3,1.2])stroke(c,[[0,y],[3.4,y+.3],[4.1,y-.1]],color,.83);
  stroke(c,[[-1,-.5],[.2,-2.2],[1.5,-2.4]],color,1.4);c.restore();
}
export function plies(c,points,width){
  stroke(c,points,"#352d29",width+1.6);stroke(c,points,"#8b6e53",width);
  stroke(c,points.map(([x,y])=>[x-.43,y-.6]),"#d4b58a",.65);
}
