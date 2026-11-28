import { stroke,oval } from "../../../cast/company/drawing.js";
import { crust,cup,lid,patch } from "./pieces.js";
import { worker } from "./workers.js";
function bench(c){
  stroke(c,[[698,328],[701,338],[705,340],[706,351]],"#4e4135",5.5);
  stroke(c,[[698,328],[701,337],[705,339],[707,350]],"#bb9d6d",2.4);
  patch(c,[[665,395],[722,392],[721,396],[663,399]],"#5f4b3b","#998569");
  patch(c,[[732,392],[749,391],[750,396],[731,396]],"#5f4b3b","#998569");
  stroke(c,[[700,396],[700,377],[745,375]],"#655446",4);
  stroke(c,[[710,376],[718,375],[720,376],[728,375]],"#cfaf7a",1.35);
  stroke(c,[[743,396],[744,422]],"#705b46",3.5);
}
function posture(r,s){
  const t=r.reducedMotion?0:r.time??0,joined=s.handover;
  const h=[680+joined*8,363+joined*15],v=[738-joined*8,358+joined*9];
  const roof=[704,337+Math.sin(t*.55)*.64];
  return {
    tessa:{x:664,y:423,facing:1,scale:1.27,crouch:4+joined*2,lean:2,stance:2,head:.13-.12*joined,hand:h,far:[roof[0]-13,roof[1]+3]},
    vica:{x:746,y:423,facing:-1,scale:1.28,crouch:6,lean:.8,stance:1.3,head:-.04+.18*joined,hand:v,far:[roof[0]+20,roof[1]+1]},
    roof,h,v,
  };
}
function people(c,r,s){
  const p=posture(r,s);
  worker(c,"vica",p.vica);worker(c,"tessa",p.tessa);
  lid(c,p.roof[0],p.roof[1]+6,-.24+s.handover*.32,.82);
  if(s.choice===1){cup(c,...p.v,1);if(!s.soak)crust(c,...p.h,0,false);}
  if(s.choice===2){crust(c,...p.h,1);if(!s.cup)cup(c,...p.v,0);}
}
function objects(c,r,s){
  for(const p of r.props.filter(p=>p.visible)){
    if(p.kind===2800)cup(c,p.x,p.y,s.cup);
    if(p.kind===2801)crust(c,p.x,p.y,s.soak);
    if(p.kind===2803){
      stroke(c,[[p.x-3,p.y+1],[p.x+3,p.y-10]],"#bfaa7c",2);
      oval(c,p.x+3,p.y-11,4.3,2.2,s.spoon?"#b5854f":"#6e6553");
    }
  }
}
export function drawHungry(c,r){
  const s=r.hungry;
  if(r.scene!==16||!s)return;
  people(c,r,s);bench(c);objects(c,r,s);
  if(s.drop)oval(c,s.dropX,s.dropY,2,2.9,"#e1aa65");
  if(s.splash>0){
    const f=1-s.splash;
    stroke(c,[[732,422],[728-f*4,422-5*s.splash]],"rgba(213,167,104,"+s.splash+")",1.15);
    oval(c,732,422,3+f*4,.9,"rgba(150,110,68,"+s.splash+")");
  }
}
