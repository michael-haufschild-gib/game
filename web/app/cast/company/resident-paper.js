import { imageStock } from "../../scenery/plates/image-stock.js";
import { houseURL } from "../../boot/paths.js";
import { dressSleeves } from "./working-sleeves.js";
import { dressShoes } from "./working-shoes.js";
import { gatheredHem } from "./gathered-hem.js";
import { stampResident } from "../../lighting/relighting/surface.js";

// Each rect surrounds an actual detached piece of the painted sheet. The neck
// offset is measured from the left of the head or coat, at the joining seam.
export const actors={
  ada:["household",[8,7,352,384,.60],[9,396,352,612,.46]],
  neri:["household",[393,5,357,368,.52],[393,395,360,614,.49]],
  girl:["household",[796,19,314,381,.57],[785,406,340,601,.46]],
  lucia:["household",[1160,7,358,385,.57],[1168,396,351,613,.46]],
  carter:["workshop",[56,1,343,344,.57],[23,364,391,518,.52]],
  usher:["workshop",[488,5,352,340,.56],[481,357,338,529,.54]],
  printer:["workshop",[982,24,273,320,.47],[946,365,342,511,.46]],
  clerk:["workshop",[1398,7,303,339,.48],[1373,364,324,523,.49]],
  lover:["chorus",[59,2,323,339,.56],[45,373,347,507,.54]],
  tenor:["chorus",[505,5,288,336,.53],[500,367,292,514,.56]],
  bina:["chorus",[928,4,339,336,.54],[931,373,348,507,.54]],
  bice:["bice",[0,62,290,360,.49],[308,6,204,502,.54]],
  silvio:["chorus",[1401,3,288,332,.50],[1377,365,324,517,.55]],
  nella:["returns",[108,15,400,439,.57],[35,461,507,829,.51]],
  orso:["returns",[638,2,418,459,.52],[653,460,514,832,.50]],
  ottavia:["backcourt",[164,3,403,431,.52],[145,460,408,662,.52]],
  leone:["backcourt",[821,10,408,415,.49],[816,451,368,669,.48]],
};
const sheets=imageStock(sheet);

async function sheet(name) {
  const image=new Image();
  image.src=houseURL(`assets/actors/${name}-cutouts.webp`);
  await image.decode();
  return image;
}

export async function dressResidents() {
  const wardrobe=[...new Set(Object.values(actors).map(parts=>parts[0]))].map(sheets.request);
  return (await Promise.all([...wardrobe,dressSleeves(),dressShoes()])).every(Boolean);
}
export async function dressResident(role) {
  const parts=actors[role];
  if(!parts)return false;
  const stock=await Promise.all([sheets.request(parts[0]),dressSleeves(),dressShoes()]);
  return stock.every(Boolean)?stock[0]:null;
}
function costumeSheet(parts) {
  if(!parts)return null;
  const name=parts[0];
  const ready=sheets.get(name);
  if(!ready)sheets.request(name);
  return ready;
}

function cut(ctx,image,role,key,at,height) {
  const part=actors[role][key==="head"?1:2];
  const [x,y,w,h,neck]=part;
  const width=height*w/h;
  const dest=[-width*neck,at,width,height];
  ctx.drawImage(image,x,y,w,h,...dest);
  stampResident(ctx,role,key,dest);
}

export function paperCostume(ctx,role,pose) {
  const piece=actors[role],image=costumeSheet(piece);
  if(!image)return false;
  const height=role==="girl"?44:48;
  if(!gatheredHem(ctx,image,piece[2],height,pose,role))cut(ctx,image,role,"coat",-56,height);
  return true;
}

export function paperPortrait(ctx,role,angle) {
  const piece=actors[role],image=costumeSheet(piece);
  if(!image)return false;
  ctx.save();ctx.translate(0,-54.3);ctx.rotate(angle);
  cut(ctx,image,role,"head",-19.2,20.2);
  ctx.restore();
  return true;
}
