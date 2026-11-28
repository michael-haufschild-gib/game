import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
const stock=imageStock(async name=>{
  const im=new Image();im.src=houseURL("assets/props/recording-"+name+".webp");await im.decode();return im;
});
const cuts=[[2,2,164,155],[170,2,164,154],[338,2,91,164],[433,2,79,164]];
function sheet(name){
  const im=stock.get(name);
  if(!im)stock.request(name);
  return im;
}
export function costumePatch(c,index,[x,y,w,h]){
  const im=sheet("company");
  if(!im)return false;
  const rect=cuts[index],height=Math.min(h,w*rect[3]/rect[2]),width=height*rect[2]/rect[3];
  c.drawImage(im,...rect,x+(w-width)/2,y,width,height);return true;
}
export function wallPicture(c,index,frame){
  const im=sheet("recesses");if(!im)return false;
  c.drawImage(im,index*256,0,256,196,...frame);return true;
}
