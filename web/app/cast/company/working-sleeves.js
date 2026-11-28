import { imageStock } from "../../scenery/plates/image-stock.js";
import { houseURL } from "../../boot/paths.js";
import { drawRegisteredBone,dyeFor } from "./wardrobe-joints.js";

export const sleevePieces=[
  [[97,2,209,402,202,43,202,382],[103,416,152,351,206,441,174,742],[96,774,159,249,169,801,189,997]],
  [[444,2,224,402,545,41,559,383],[475,416,154,352,560,442,556,743],[451,775,260,239,506,803,680,943]],
  [[835,3,220,402,945,42,945,382],[849,416,176,353,956,443,929,742],[843,773,177,250,890,802,967,959]],
  [[1205,2,223,402,1308,42,1320,383],[1246,416,181,351,1320,442,1332,741],[1200,775,246,240,1245,802,1410,974]],
];
const sleeves=imageStock(async()=>{
  const image=new Image();image.src=houseURL("assets/actors/working-sleeves.webp");await image.decode();
  const shadow=document.createElement("canvas");shadow.width=image.width;shadow.height=image.height;
  const ctx=shadow.getContext("2d");ctx.drawImage(image,0,0);
  ctx.globalCompositeOperation="source-atop";ctx.fillStyle="rgba(47,33,42,.34)";
  ctx.fillRect(0,0,shadow.width,shadow.height);
  return [shadow,image];
});
export const dressSleeves=()=>sleeves.request("house");

export function workingSleeve(ctx,person,shoulder,elbow,touch,near){
  const sheet=sleeves.get("house");
  if(!sheet){dressSleeves();return false;}
  const dye=dyeFor(person),[upper,lower,palm]=sleevePieces[dye];
  const image=sheet[Number(near)];
  const dx=touch[0]-elbow[0],dy=touch[1]-elbow[1],d=Math.max(1,Math.hypot(dx,dy));
  const hand=Math.min(d*.33,4.2);
  const wrist=[touch[0]-hand*dx/d,touch[1]-hand*dy/d];
  drawRegisteredBone(ctx,image,upper,shoulder,elbow,[dye,"upper"]);
  drawRegisteredBone(ctx,image,palm,wrist,touch,[dye,"palm"]);
  drawRegisteredBone(ctx,image,lower,elbow,wrist,[dye,"lower"]);
  return true;
}
