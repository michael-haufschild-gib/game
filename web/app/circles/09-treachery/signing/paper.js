import { impressedPlayer,musician } from "../../01-limbo/paperorchestra/material.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { traced } from "./score.js";

const stock=[[-32,-14],[-5,-15],[17,-13],[31,-14],[33,12],[7,14],[-30,13]];
function edge(c,points,face,line){
  c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
  c.closePath();c.fillStyle=face;c.fill();c.lineWidth=.9;c.strokeStyle=line;c.stroke();
}
function ticket(c,id,x,y,scale,imprint){
  if(id!==null&&!imprint){musician(c,id,[x,y],.98,-.10,scale);return;}
  if(id!==null&&impressedPlayer(c,id,x,y,scale))return;
  c.save();c.translate(x,y);c.scale(scale,scale);
  const ink=imprint?"#4b3d3b":"#b49a6c",edgeInk=imprint?"#604b3e":"#625244";
  edge(c,[[-3,0],[-2,-6],[-4,-9],[-2,-12],[2,-12],[4,-7],[2,-3],[4,0]],ink,edgeInk);
  oval(c,-.2,-14,2.3,2.8,ink);
  if(id===14)stroke(c,[[-4,-2],[3,-10],[3,-13]],ink,1.5);
  if(id===8){oval(c,-4,-8,2.5,3,ink);stroke(c,[[-7,-3],[0,-13]],ink,1.1);}
  c.restore();
}
function lines(c,score){
  stroke(c,[[-28,0],[27,0]],"#aa9476",.68);
  stroke(c,[[-1,-11],[-.5,-1]],"#a49072",.74);
  for(let i=0;i<3;i++){
    const x=-27+i*8;stroke(c,[[x,4],[x+4,3],[x+6,4]],"#655244",.9);
    stroke(c,[[x,8],[x+5,7]],"#8c7562",.64);
  }
  score.ink.forEach((v,i)=>{
    if(v>0)stroke(c,traced(i,v),i?"#5d3831":"#363632",1.18);
  });
}
export function accountPage(c,p,score,size=1,angle=0,printed=false){
  c.save();c.translate(p.x,p.y);c.rotate(angle);c.scale(size,size);
  edge(c,stock,"#503e36","#382c29");
  c.translate(0,-1);
  const tone=c.createLinearGradient(-21,-13,22,13);
  tone.addColorStop(0,"#e0c294");tone.addColorStop(.55,"#cfb48e");tone.addColorStop(1,"#b49e89");
  edge(c,stock,tone,"#765946");lines(c,score);
  if(score.pressed>=1)ticket(c,score.player,26,10,.60,printed);
  stroke(c,[[-29,10],[-15,11],[2,10]],"#dac5a6",.8);
  c.restore();
}
export function littlePlayer(c,id,p,scale){ticket(c,id,p.x,p.y,scale,false);}
export function quill(c,p){
  stroke(c,[[p.x,p.y],[p.x+6,p.y-12],[p.x+12,p.y-20]],"#4f3930",1.85);
  edge(c,[[p.x+5,p.y-11],[p.x+8,p.y-20],[p.x+13,p.y-23],[p.x+11,p.y-16]],"#d7c8ac","#836c59");
}
