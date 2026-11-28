import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
const stock=imageStock(async name=>{
  const im=new Image();im.src=houseURL("assets/props/"+name+".webp");await im.decode();return im;
});
// Six pieces on equal transparent mounts, independent neck and shoulder pivots.
export function dressed(c,role,part,[x,y,w,h]){
  const atlas="petition-company",im=stock.get(atlas);
  if(!im){stock.request(atlas);return false;}
  const col={remi:0,ilda:1,officer:2}[role];
  c.drawImage(im,col*128,part*160,128,160,x,y,w,h);
  return true;
}
