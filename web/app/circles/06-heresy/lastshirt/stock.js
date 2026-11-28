import { houseURL } from "../../../boot/paths.js";
const cards=new Map();
export function card(name){
  if(!cards.has(name)&&typeof Image!=="undefined"){
    const image=new Image();
    image.src=houseURL("app/circles/06-heresy/lastshirt/art/"+name+".webp");
    cards.set(name,image);
  }
  const image=cards.get(name);
  return image?.complete&&image.naturalWidth?image:null;
}
export function stamp(ctx,name,x,y,w,h){
  const picture=card(name);if(!picture)return false;
  ctx.drawImage(picture,x,y,w,h);return true;
}
