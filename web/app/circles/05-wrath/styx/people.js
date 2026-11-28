import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { piece } from "./paper.js";
import { blend,ease } from "./witness.js";

function head(c,which,at,angle,speaks){
  c.save();c.translate(...at);c.rotate(angle);
  const man=which==="man",x=man?-24.7:-2.1,y=man?-19:-14.8;
  if(!piece(c,which+"Head",[x,y,28.2,26.7])){
    oval(c,x+12,y+10,10.4,11.0,man?"#96765b":"#b5a08a");
    const d=man?1:-1;
    polygon(c,[[-6*d,-8],[1*d,-5],[3*d,-2],[-1*d,-2],[-1*d,2],[-7*d,5]],"#b89877");
  }
  // Keep the actual profile at the solved mouth/water contact.
  stroke(c,[[man?-3:.8,.2],[man?-.3:2.9,.1]],"#634b42",speaks?1.7:.72);
  stroke(c,[[man?-2.5:2.7,-1.2],[man?-.2:.5,-1.7]],"#cbad89",.72);
  if(speaks)stroke(c,[[.3,1.1],[1.7,1.3]],"#c7a38b",.66);
  c.restore();
}
export function splitSleeve(p){
  const x=p.man[0]-11,y=p.man[1]+17;
  return [[x-6,y-1],[x-2.8,y+1],[x,y+3.4],[x+2,y+5.6]];
}
function coat(c,x,y,w,h,role){
  if(piece(c,role+"Coat",[x,y,w,h]))return;
  polygon(c,[[x+5,y+2],[x+w*.54,y],[x+w-2,y+5],[x+w,y+h],
    [x,y+h],[x+1,y+8]],role==="man"?"#6f6051":"#71715d","#a39475");
}
export function bodies(c,p,time){
  const [mx,my]=p.man,[wx,wy]=p.woman;
  coat(c,mx-33,my+4.4,32,39,"man");coat(c,wx+1,wy+4.8,27.5,38,"woman");
  const tear=splitSleeve(p);
  stroke(c,tear,"#3b302d",2.2);
  for(const [x,y] of tear.slice(1))stroke(c,[[x-1.5,y+.3],[x+1.3,y-.9]],"#b88772",.8);
  const words=p.memory==="address"&&p.next>.32&&Math.sin(time*3.2)>.15;
  head(c,"man",p.man,-.28-.36*p.old,false);
  head(c,"woman",p.woman,.14+.42*p.next,words);
}
function palm(c,at,spread,facing){
  const [x,y]=at;
  oval(c,x,y,4.2,2.9,"#b39578");
  for(let i=0;i<4;i++){
    const fx=x+(1.1+i*.58)*facing,fy=y+1.5-i*.83;
    stroke(c,[[fx,fy],[fx+facing*(1.4+spread*(3.3-i*.31)),fy-spread*(i*.66+.6)],
      [fx+facing*(1.7+spread*(4.6-i*.29)),fy+.9-spread*(i*.70+.9)]],"#c7ac89",1.05);
  }
  stroke(c,[[x-.8*facing,y],[x+1.8*facing,y-3.3],[x+3.1*facing,y-3.6]],"#ccb090",1.36);
}
function arm(c,[shoulder,elbow,hand],sleeve,spread,facing){
  limb(c,shoulder,elbow,4.4,3,sleeve);
  limb(c,elbow,hand,2.8,1.64,"#a18970");
  stroke(c,[[elbow[0]-1.8,elbow[1]-.65],[elbow[0]+2.3,elbow[1]+1.1]],"#bfad8b",1.38);
  palm(c,hand,spread,facing);
}
export function grips(p,time){
  const [wx,wy]=p.woman;
  const cradle=[blend(463.5,wx+8,p.open),blend(p.water-.8,wy+4.1,p.open)];
  let answer=[wx+.8,wy+7.3],far=[450,p.water+13];
  if(p.memory==="sleeve"){
    const tear=splitSleeve(p),trav=ease(.5+.5*Math.sin(time*1.13));
    answer=[blend(tear[0][0],tear[3][0],trav),blend(tear[0][1],tear[3][1],trav)];
  }
  if(p.memory==="address"){
    const knock=ease(Math.max(0,Math.sin(time*3.2)));
    far=[446.8+knock*4.2,390.1-knock*2.5];
  }
  return {cradle,answer,far};
}
export function arms(c,p,time){
  const {cradle,answer,far}=grips(p,time);
  const [mx,my]=p.man,[wx,wy]=p.woman;
  arm(c,[[mx-15,my+9],[mx-24,p.water+8],far],"#685b4d",.15,1);
  arm(c,[[wx+13,wy+10],[wx+14,wy+21],answer],"#727263",.45,-1);
  arm(c,[[mx-9,my+11],[mx-6,p.water+9],cradle],"#725f50",p.open,1);
}
