import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { residentLegs } from "../../../cast/company/leg-pose.js";
import { dressShoes,workingShoes } from "../../../cast/company/working-shoes.js";
import { dressSleeves,workingSleeve } from "../../../cast/company/working-sleeves.js";
import { performer,residentLamps } from "../../../engine/performers.js";
import { houseURL } from "../../../boot/paths.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { armPins,roofCompany } from "./blocking.js";

const cloth={tilde:"#696051",mina:"#854f43"};
const stock=imageStock(async name=>{
  const im=new Image();im.src=houseURL("assets/props/"+name+".webp");await im.decode();return im;
});
export const loadRoofCompany=()=>Promise.all([stock.request("roof-company"),dressShoes(),dressSleeves()]);
function dress(c,role,row,box){
  const image=stock.get("roof-company");
  if(!image){stock.request("roof-company");return false;}
  c.drawImage(image,role==="tilde"?0:128,row*144,128,144,...box);
  return true;
}
function boots(c,p){
  for(const leg of residentLegs(p)){
    if(workingShoes(c,p.role,leg))continue;
    const {hip,knee,ankle,sole,pitch}=leg;
    limb(c,hip,knee,4.8,3.5,cloth[p.role]);limb(c,knee,ankle,3.4,2.1,"#706554");
    c.save();c.translate(...sole);c.rotate(pitch);
    polygon(c,[[-3,-4],[1,-5],[3,-3],[8,-2],[9,-.6],[8,0],[-3,0]],"#49382d","#6b5946");c.restore();
  }
}
function sleeve(c,p,near){
  const {shoulder,elbow,touch}=armPins(p,near);
  if(workingSleeve(c,p.role,shoulder,elbow,touch,near))return;
  limb(c,shoulder,elbow,4.8,3.6,cloth[p.role]);limb(c,elbow,touch,3.4,1.7,cloth[p.role]);
  stroke(c,[elbow,[elbow[0]+1.6,elbow[1]+.8]],"#ae9175",.8);
  oval(c,...touch,2.4,1.65,"#bc997c");
}
function bodice(c,p){
  c.save();c.translate(0,-31);c.rotate(p.tilt);c.scale(p.turn,1);c.translate(0,31);
  if(!dress(c,p.role,1,[-15,-64,31,49])){
    polygon(c,[[-9,-57],[-4,-63],[7,-60],[10,-51],[6,-36],[12,-16],[-12,-16],[-8,-35]],cloth[p.role],"#a3856a");
  }
  c.translate(0,-57);c.rotate(p.head);
  if(!dress(c,p.role,0,[-11,-23,25,27])){
    oval(c,0,-11,8,11,"#bf987c");oval(c,-2,-19,8,4.1,cloth[p.role]);
  }
  c.restore();
}
function draw(c,p){
  c.save();c.translate(p.x,p.y);c.scale(p.face,1);
  boots(c,p);c.translate(p.lean,p.dip);
  sleeve(c,p,false);bodice(c,p);sleeve(c,p,true);c.restore();
}
export function garments(c,s,left){
  for(const p of roofCompany(s)){
    if(p.x+42<=left || p.x-42>=left+960)continue;
    performer(c,p.x,p.y,1.12,ink=>draw(ink,p),residentLamps(c));
  }
}
