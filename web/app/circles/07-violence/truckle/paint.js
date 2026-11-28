import { oval,stroke } from "../../../cast/company/drawing.js";
import { longHem } from "../ashwood/cargo.js";
import { performer,residentLamps } from "../../../engine/performers.js";
import { bed,channels,line } from "./cot.js";
import { castWard } from "./people.js";
import { worker } from "./costume.js";
import { rail,teaCup,wood } from "./pieces.js";
function shelter(c,s){
  const shade=c.createLinearGradient(9,0,82,0);
  shade.addColorStop(0,"rgba(88,66,58,.59)");shade.addColorStop(.4,"rgba(56,43,42,.85)");shade.addColorStop(1,"rgba(101,77,61,.68)");
  c.fillStyle=shade;c.beginPath();c.moveTo(31,308);c.lineTo(84,310);c.lineTo(86,409);
  c.bezierCurveTo(67,403,54,417,43,411);c.lineTo(39,346);c.closePath();c.fill();
  for(const x of [43,50,63,73])stroke(c,[[x-4,309],[x-2,344],[x+3,400]],"#776453",1.2);
  wood(c,[24,305],[89,308],2.7,"#8b7257");
  for(const x of [34,44,54,65,78])oval(c,x,309,1.2,2.6,"#ad9679");
  const beam=s.floor(-40)-11;
  wood(c,[-79,beam+1],[-34,beam],5.5,"#796048");
  wood(c,[-73,beam+2],[-72,s.floor(-72)],2.5,"#8d7158");
  wood(c,[-36,beam+1],[-36,s.floor(-36)],2.6,"#a08363");
  wood(c,[-34,beam+3],[-34,beam-24],3.7,"#957855");
  stroke(c,[[-84,beam-16],[-66,beam-17],[-37,beam-16]],"#9b9281",5.2);
  wood(c,[-22,383],[-5,383],3,"#9d7c59");
  stroke(c,[[-16,381],[-18,376],[-15,373],[-12,374],[-12,379]],"#bfaa86",1.5);
}
function visibleHand(r,k){
  const p=r.props?.find(f=>f.kind===k&&f.state===1);
  if(!p)return null;
  return {kind:k,x:p.x+(r.scene-46)*960,y:p.y};
}
function cup(c,r,s,crew){
  const held=visibleHand(r,4005),call=Math.sin(s.answer*Math.PI);
  if(held){teaCup(c,held.x,held.y,s);return;}
  if(!s.route){
    teaCup(c,s.x-13,rail(s,s.x-13)-6.5,s,.065*Math.sin(s.spill*11)*s.spill);
    return;
  }
  const position=cupHand(s,crew);
  if(crew.service)visitor(c,crew.service.visitor);
  teaCup(c,...position,s,-.25*call);
}
export function cupHand(s,crew){
  if(s.rest<.34)return crew.agnese.near;
  if(s.route===2 && s.rest<.85)return crew.rocco.near;
  return crew.service?.cup??[-13,377];
}
function visitor(c,hand){
  const elbow=[6,hand[1]-3];
  stroke(c,[[11,hand[1]-4],elbow],"#5e564d",6.1);
  stroke(c,[elbow,hand],"#b5997d",3.2);oval(c,...hand,2.1,1.3,"#c5a890");
}
function blanket(c,r,p){
  if(r.ashwood?.passenger!==2||r.ashwood.travel<1||r.truckle.rest<.92)return;
  c.save();c.translate(p.stiff[0]-2,p.stiff[1]-11);
  c.scale(.65,.66);longHem(c,0,0,r.texture??"rgba(0,0,0,0)");c.restore();
}
function shoes(c,s){
  if(s.route!==2)return;
  const pass=Math.max(0,Math.min(1,(s.rest-.17)/.12));
  const x=55+8*pass,y=s.floor(x)-.7;
  for(const d of [0,5]){
    stroke(c,[[x+d-2,y-2.2],[x+d-1,y-.9],[x+d+3,y-.7]],"#48403a",2.9);
    stroke(c,[[x+d-2,y-3.3],[x+d+.2,y-1.8]],"#987e61",.95);
  }
}
function offeredContact(r){
  const a=r.action;
  if(r.scene!==45||r.props?.[a?.propId]?.kind!==4000)return null;
  if(!["reach","withdraw"].includes(a.phase))return null;
  const x=a.handWorldX-46*960;
  return Number.isFinite(x)&&Math.abs(x+99)<19?[x,a.handY]:null;
}
function strop(c,r,s,contact){
  const hand=visibleHand(r,4001),post=[s.x,s.rim-10];
  const tip=contact??(hand?[hand.x,hand.y]:post);
  stroke(c,[post,[tip[0]-4,tip[1]+4],[tip[0]+3,tip[1]+4],tip],"#ac6651",2.3);
}
function player(c,p){
  performer(c,p.hip[0],p.ground,1.36,ctx=>worker(ctx,p),residentLamps(c));
}
export function drawTruckle(c,r){
  const s=r.truckle;if(!s||!r.started||(r.scene!==45&&r.scene!==46))return;
  const contact=offeredContact(r),crew=castWard(s,contact);
  c.save();c.beginPath();c.rect(0,0,960,540);c.clip();c.translate((46-r.scene)*960,0);
  shelter(c,s);channels(c,s);shoes(c,s);
  // Rocco is on the near rail. His planted splint stays in front of
  // the ticking. Agnese is beyond the rope until she lies on the bed.
  if(!s.route)player(c,crew.agnese);
  bed(c,s);
  if(s.route)player(c,crew.agnese);
  player(c,crew.rocco);blanket(c,r,crew.rocco);
  line(c,s,visibleHand(r,4003),crew.agnese);strop(c,r,s,contact);cup(c,r,s,crew);
  c.restore();
}
