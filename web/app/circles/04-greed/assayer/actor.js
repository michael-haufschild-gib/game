import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { performer } from "../../../engine/performers.js";
import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { joint,hand } from "../../07-violence/ashboard/paper.js";
import { polygon } from "../../../cast/upstage-company/hands.js";

const sheets=imageStock(async()=>{
  const image=new Image();image.src=houseURL("app/circles/04-greed/assayer/art/lisetta.webp");
  await image.decode();return image;
});
const divide=[[697,0],[696,568],[632,713],[551,855],[550,1254]];
const head={box:[0,137,660,716],edge:[[0,0],...divide,[0,1254]]};
const apron={box:[625,0,629,1254],edge:[[1254,0],...divide,[1254,1254]]};
export const dresser=()=>sheets.request("lisetta");
function card(c,sheet,part,[x,y,w,h]){
  const [left,top,width,height]=part.box;
  c.save();c.translate(x,y);c.scale(w/width,h/height);c.translate(-left,-top);
  c.beginPath();c.moveTo(...part.edge[0]);for(const point of part.edge.slice(1))c.lineTo(...point);
  c.closePath();c.clip();c.drawImage(sheet,0,0,1254,1254);c.restore();
}
function cloth(c,s,w){
  c.save();c.translate(503+w.lean,258+w.dip);c.rotate(.04*w.load);
  if(s)card(c,s,apron,[-12,-1,25,48]);
  else polygon(c,[[-5,0],[6,1],[9,14],[13,46],[-12,45]],"#74543d","#aa8564");
  const profile=Math.cos(Math.PI*w.open);
  stroke(c,[[0,-15],[-.8,-9],[0,-2]],"#b59b78",1.8);
  c.scale(profile,1);c.rotate(.03+.23*w.open-.12*w.load);
  if(s)card(c,s,head,[-10.8,-19.8,19.6,22]);
  else {oval(c,0,-9,7,9,"#bd9878");stroke(c,[[-6,-13],[0,-17],[6,-13]],"#bba07a",3);}
  c.restore();
}
function leg(c,heel,dip,near){
  const hip=[near?506:500,289+dip],ankle=[heel,314],knee=joint(hip,ankle,15,near?-1:1);
  limb(c,hip,knee,3.9,2.6,near?"#665b50":"#493f38");
  limb(c,knee,ankle,2.5,1.7,near?"#a4967e":"#887f6c");
  stroke(c,[[heel-.9,314],[heel-1,316.7],[heel+5.3,317]],"#453a32",3);
  stroke(c,[[heel-2,317.8],[heel+6,318.1]],"#baa180",.85);
}
function arm(c,shoulder,wrist,near){
  const elbow=joint(shoulder,wrist,16.6,near?1:-1);
  limb(c,shoulder,elbow,3.8,2.7,near?"#aa9c7e":"#8c816a");
  stroke(c,[[elbow[0]-2,elbow[1]],[elbow[0]+2,elbow[1]-1]],"#cab89a",2);
  limb(c,elbow,wrist,2.4,1.55,near?"#b38a65":"#967457");
  hand(c,wrist,Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0]),near?"#ba946f":"#a18265");
}
export function caster(c,w){
  const sheet=sheets.get("lisetta");
  if(!sheet && typeof Image!=="undefined")dresser();
  performer(c,503,318,1,surface=>{
    leg(surface,495,w.dip,false);leg(surface,513,w.dip,true);
    arm(surface,[498+w.lean,264+w.dip],w.leftHand,false);
    cloth(surface,sheet,w);
    arm(surface,[505+w.lean,262+w.dip],w.rightHand,true);
  });
}
