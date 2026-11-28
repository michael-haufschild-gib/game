import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";

function inkRows(alpha,w,h){
  return Array.from({length:h},(_,y)=>{
    const row=[];let run=-1;
    for(let x=0;x<=w;x++){
      const opaque=x<w && alpha[4*(y*w+x)+3]>47;
      if(opaque && run<0)run=x;
      if(!opaque && run>=0){row.push([run/w,x/w]);run=-1;}
    }
    return row;
  });
}
const stock=imageStock(async key=>{
  const image=new Image();
  image.src=houseURL("app/circles/06-heresy/chapel-stock/art/"+key+".webp");
  await image.decode();
  const scale=Math.min(1,96/Math.max(image.width,image.height));
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(scale*image.width));c.height=Math.max(1,Math.round(scale*image.height));
  const brush=c.getContext("2d",{willReadFrequently:true});
  brush.drawImage(image,0,0,c.width,c.height);
  const rows=inkRows(brush.getImageData(0,0,c.width,c.height).data,c.width,c.height);
  return {image,rows};
});
export function fetchCut(key){
  const part=stock.get(key);
  if(!part && typeof Image!=="undefined")stock.request(key);
  return part;
}
export const loadCut=key=>stock.request(key);
export function edgeDistance(rows,w,h,q){
  const pitch=h/rows.length;
  let best=Infinity;
  for(let i=0;i<rows.length;i++){
    const dy=Math.max(i*pitch-q[1],q[1]-(i+1)*pitch,0);
    if(dy>=best)continue;
    for(const [a,b] of rows[i]){
      const dx=Math.max(a*w-q[0],q[0]-b*w,0);
      best=Math.min(best,Math.hypot(dx,dy));
      if(best===0)return 0;
    }
  }
  return best;
}
