import { houseURL } from "../../../boot/paths.js";
const images=new Map();
export function stock(name){
  if(!images.has(name) && typeof Image!=="undefined"){
    const image=new Image();
    image.src=houseURL("app/circles/03-gluttony/scullery/art/"+name+".webp");
    images.set(name,image);
  }
  const image=images.get(name);
  return image?.complete && image.naturalWidth>0?image:null;
}
export function piece(ctx,name,x,y,w,h){
  const image=stock(name);
  if(image)ctx.drawImage(image,x,y,w,h);
  return Boolean(image);
}
