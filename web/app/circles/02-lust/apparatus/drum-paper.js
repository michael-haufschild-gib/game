import { score } from "./outlines.js";
import { grain,linear,oval,path,stroke } from "../../../scenery/kit/material.js";
import { scarf } from "./windshop.js";
import { lipY,paperX } from "./drum-landmarks.js";
import { fixedGuides,hornStamp,ratchet } from "./drum-guides.js";

// Leave a clear margin under the hanging release line at the right of the leaf.
const paper=new Path2D(score.svg);
function wrinkles(c){
  for(const x of [561,568])stroke(c,[[x,304],[x+2,306],[x+2,310]],"#a45744",2);
  stroke(c,[[559,323],[586,323],[611,322],[642,324],[688,322],[728,323]],"#927c61",1.15);
}
function line(c,row,base,project){
  if(!row?.length)return;
  const pts=row.map((v,i)=>[paperX(project((i+.5)/row.length)),base-10.5*v]);
  stroke(c,pts,"#523a2c",1.8);
}
function tornLip(c,r,which,y,project){
  const t=r.hammerMarks?.[which],strength=r.hammerInk?.[which];
  if(!Number.isFinite(t) || !(strength>.4))return;
  const x=paperX(t),depth=3.3+2.4*strength;
  c.fillStyle="#614735";c.beginPath();
  c.moveTo(x-4.2,y-.2);c.lineTo(x+.6,y+depth);c.lineTo(x+4.1,y-.2);c.fill();
  stroke(c,[[x-4.25,y-.4],[x+.25,y+depth],[x+4.15,y-.6]],"#f1d9b0",1.45);
  stroke(c,[[558,y+.5],[x-4.5,y],[x-3.5,y+.5]],"#826950",1);
  stroke(c,[[x+4.3,y],[728,y+.5]],"#826950",1);
  for(const tooth of [.045,.078]){
    const a=paperX(project(tooth));
    stroke(c,[[a-1.4,y-2.7],[a+1.5,y-.9]],which?"#d8cdb5":"#9d5041",1.8);
  }
}
function feeler(c,at,y,tracking){
  stroke(c,[[at-5,y-11],[at-1,y-6],[at,y+1]],tracking?"#523c2b":"#8c735d",1.4);
  oval(c,at,y+1,1.8,1.1,"#e8ce9b");
}
function sample(row,t){
  return row?.[Math.floor(t*row.length)]??0;
}
export function strip(c,r,ink) {
  path(c,paper,linear(c,[601,299],[608,354],[[0,"#dbc7a3"],[.42,"#bfae93"],[1,"#ab8f74"]]),"#e2caa5");
  grain(c,paper,ink);
  c.save();c.clip(paper);wrinkles(c);
  if(r.props[1].state===2&&r.promptwalk?.source)attached(c,r);
  fixedGuides(c);
  c.restore();
}
function attached(c,r){
  const s=r.promptwalk,p=r.progress,shift=r.feederDepth,forward=Boolean(r.seatShadowX);
  const lower=t=>(forward?t:1-t)+shift;
  line(c,s.upper,315,t=>t);
  line(c,s.lower,338,lower);
  tornLip(c,r,0,lipY[0],t=>t);
  tornLip(c,r,1,lipY[1],lower);
  const reading=forward?p-shift:1-p+shift;
  const x=paperX(p);
  const tooth=r.props[4].state===2;
  stroke(c,[[x,302],[x,345]],"#aa7950",.9);
  feeler(c,x,315-10.5*sample(s.upper,p),tooth);
  feeler(c,x,338-10.5*sample(s.lower,reading),tooth);
  ratchet(c,p);
  if(s.source===2)stroke(c,[[717,345],[720,342],[723,345],[720,347],[717,345]],"#765f49",1);
}
export function listeners(c,r,mask,upper,lower){
  const p=r.progress,offset=r.feederDepth;
  const below=r.seatShadowX?p-offset:1-p+offset;
  const running=r.props[1].state===2 && r.props[4].state===2;
  reed(c,upper,running?sample(r.promptwalk?.upper,p):0,mask,true);
  reed(c,lower,running?sample(r.promptwalk?.lower,below):0,mask,false);
  hornStamp(c,upper,true);hornStamp(c,lower,false);
}
function reed(c,horn,pressure,mask,upper){
  const covered=mask.state===2&&Math.abs(mask.y-horn.y)<2;
  const x=horn.x+12,y=horn.y+4,colour=upper?"#bb6d57":"#daceaa";
  const points=covered?[[x-3,y-1],[x+8,y-1],[x+14,y+1]]:
    [[x,y],[x+4,y+8-pressure*6],[x+6+pressure*12,y+23-pressure*18]];
  stroke(c,points,"#4e3c33",4.6);stroke(c,points,colour,2.7);
  const tip=points.at(-1);
  stroke(c,[[tip[0]-1.5,tip[1]],[tip[0]+2,tip[1]+1]],upper?"#e3bba0":"#897e68",1.4);
}
export function foldedScore(c,r,p,texture){
  scarf(c,r,p,texture);
  const sheets=r.promptwalk;
  if(sheets?.source){
    for(const [y,row] of [[-3,sheets.upper],[3,sheets.lower]]){
      const marks=row.map((mark,i)=>[-12+24*(i+.5)/row.length,y-3.5*mark]);
      stroke(c,marks,"#604c40",1.1);
    }
  }
  stroke(c,[[-11,-8],[-9,-5],[-9,-1]],"#a45744",1.8);
}
