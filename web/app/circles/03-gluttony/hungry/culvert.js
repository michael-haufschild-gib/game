import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { stock } from "./pieces.js";
import { share,shelter } from "./sharing.js";
import { blows } from "./weather.js";
const opening=[36,182,132,181];
const edge=[[39,361],[40,247],[44,229],[50,213],[61,198],[75,189],[90,184],[104,185],
  [117,191],[130,200],[141,213],[151,230],[157,248],[159,269],[157,291],[153,315],[147,341],[143,361]];
const clip=edge.map(([x,y])=>[x,rawToWorldY(18,x,y)]);
function aperture(c){
  c.beginPath();c.moveTo(...clip[0]);for(const p of clip.slice(1))c.lineTo(...p);c.closePath();c.clip();
}
function hailSheet(c,t,roof,front){
  const total=front?14:27;
  for(let i=0;i<total;i++){
    const x=43+(i*31.17)%113;
    const rim=roof.y+Math.sin(roof.a)*(x-roof.x);
    const cover=front&&Math.abs(x-roof.x)<31;
    const bed=cover?rim:358;
    const fall=(t*(.49+(i%7)*.031)+i*.187)%1;
    const y=185+(bed-185)*fall*fall;
    if(fall>.965){oval(c,x,bed,2.5,.58,front?"#a5a89e":"#686b68");continue;}
    stroke(c,[[x-2*fall,y-2.2-fall*3.4],[x,y]],front?"rgba(184,197,192,.70)":"rgba(153,165,162,.35)",front?1.2:.8);
  }
}
function lidHits(c,s,roof){
  for(const [at,lever,mass] of blows){
    const phase=(s.sharing-at)/.12;if(phase<-.26||phase>.34)continue;
    const x=roof.x+lever,y=roof.y+lever*Math.sin(roof.a);
    const height=phase<0 ? -phase*130 : Math.sin(Math.PI*phase/.34)*6;
    oval(c,x+Math.max(0,phase)*9,y-height,mass*1.55,1.1,"#c5c8b8");
  }
}
export function rainKitchenBounds(r){
  if(r.scene!==18||!r.hungry)return null;
  const [x,y,w,h]=opening,top=rawToWorldY(18,x,y);
  return [x,top,w,rawToWorldY(18,x,y+h)-top];
}
export function rainOpening(r,left){
  if(left>168||left+960<36)return null;
  const box=rainKitchenBounds(r);if(!box)return null;
  const art=stock("culvert");if(!art)return null;
  const drift=Math.max(-6,Math.min(6,(left+480-103)*.048));
  return {art,clip,box,picture:[box[0]-8+drift,box[1]-5,box[2]+16,box[3]+9]};
}
export function rainKitchen(c,r){
  const b=rainKitchenBounds(r);if(!b)return;
  const s=r.hungry,t=r.reducedMotion?1.43:r.time??0,roof=shelter(s);
  c.save();aperture(c);c.translate(0,b[1]);c.scale(1,b[3]/opening[3]);c.translate(0,-opening[1]);
  hailSheet(c,t,roof,false);share(c,s);hailSheet(c,t,roof,true);lidHits(c,s,roof);
  c.restore();
}
