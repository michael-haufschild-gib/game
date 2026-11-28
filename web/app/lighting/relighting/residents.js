import { houseURL } from "../../boot/paths.js";
import { imageStock } from "../../scenery/plates/image-stock.js";
import { cellNumber,cellSize,padding,columns } from "./resident-cells.js";

const stock=imageStock(async()=>{
  const image=new Image();
  image.src=houseURL("app/lighting/relighting/residents.png");await image.decode();return image;
});
const tiles=new WeakMap(),size=cellSize-2*padding;

function fullTile(image,id){
  let sheet=tiles.get(image);
  if(!sheet){sheet=new Map();tiles.set(image,sheet);}
  if(!sheet.has(id)){
    const x=id%columns*cellSize+padding,y=Math.floor(id/columns)*cellSize+padding;
    sheet.set(id,{image,crop:[x,y,size,size],bands:new Map()});
  }
  return sheet.get(id);
}
export function warmResidents(){return stock.request("company");}
export function residentTile(subject,part,rows){
  const id=cellNumber(subject,part);
  if(!Number.isInteger(id))return null;
  const image=stock.get("company");
  if(!image){void warmResidents();return null;}
  const full=fullTile(image,id);
  if(!rows)return full;
  const [top,bottom]=rows;
  if(!(top>=0&&bottom>top&&bottom<=1))return null;
  const key=top+"/"+bottom;
  if(!full.bands.has(key)){
    const [x,y]=full.crop,source=[0,top*size,size,(bottom-top)*size];
    full.bands.set(key,{image,full,source,crop:[x,y+source[1],size,source[3]]});
  }
  return full.bands.get(key);
}
