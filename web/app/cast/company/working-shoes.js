import { imageStock } from "../../scenery/plates/image-stock.js";
import { houseURL } from "../../boot/paths.js";
import { drawRegisteredBone,dyeFor } from "./wardrobe-joints.js";
import { stampResident } from "../../lighting/relighting/surface.js";

export const shoePieces=[
  [[73,7,232,414,193,40,177,391],[118,425,149,387,192,457,183,783],[14,832,362,168,92,995]],
  [[451,7,254,414,578,44,565,391],[498,425,148,386,569,460,563,785],[402,843,349,156,465,993]],
  [[836,7,247,416,951,44,948,393],[880,429,147,386,959,461,942,788],[773,827,361,172,850,994]],
  [[1222,7,253,415,1346,45,1341,394],[1264,425,145,387,1336,461,1334,788],[1154,827,374,172,1231,994]],
];
const sheets=imageStock(async()=>{
  const image=new Image();image.src=houseURL("assets/actors/working-shoes.webp");await image.decode();
  return image;
});
export const dressShoes=()=>sheets.request("house");
function shoe(ctx,sheet,row,leg,dye){
  const [x,y,w,h,heel,floor]=row;
  const stock=sheet.width/1536,scale=13.1/w;
  ctx.save();ctx.translate(...leg.sole);ctx.rotate(leg.pitch);ctx.scale(scale,scale);
  const dest=[x-heel,y-floor,w,h];
  ctx.drawImage(sheet,x*stock,y*stock,w*stock,h*stock,...dest);
  stampResident(ctx,dye,"shoe",dest);
  ctx.restore();
}
export function workingShoes(ctx,person,leg){
  const sheet=sheets.get("house");
  if(!sheet){dressShoes();return false;}
  const dye=dyeFor(person),[thigh,stocking,leather]=shoePieces[dye];
  drawRegisteredBone(ctx,sheet,stocking,leg.knee,leg.ankle,[dye,"stocking"]);
  shoe(ctx,sheet,leather,leg,dye);
  drawRegisteredBone(ctx,sheet,thigh,leg.hip,leg.knee,[dye,"thigh"]);
  return true;
}
