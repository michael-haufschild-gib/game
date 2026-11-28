import { houseURL } from "../../boot/paths.js";
import { imageStock } from "./image-stock.js";

const pieces=imageStock(async name=>{
  const image=new Image();
  image.src=houseURL("assets/props/"+name+".webp");
  await image.decode();
  return image;
});
export function propPicture(name){
  const piece=pieces.get(name);
  if(!piece)pieces.request(name);
  return piece;
}
export function loadPropPicture(name){return pieces.request(name);}
