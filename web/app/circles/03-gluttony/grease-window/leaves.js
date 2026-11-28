import { grain,linear,oval,path,rubbedEdge,stroke } from "../../../scenery/kit/material.js";
import { aperture,offsets,sheets } from "./stock.js";

const faces=sheets.map(shape=>new Path2D(shape.svg));
const gripPrint=new Path2D("M-36 16Q-30 8-22 8Q-24 3-32-4Q-34-8-30-9Q-23-7-17 0Q-22-15-17-16Q-14-18-9-2Q-9-20-5-19Q-1-19-2-3Q4-19 7-17Q10-14 5 0Q12-10 14-7Q16-5 9 6Q3 19-9 19Q-18 18-22 15Z");
const ladle=new Path2D("M-30-2Q-23 10-8 10Q2 10 8 0L31-9Q34-10 34-7L9 5Q3 16-10 16Q-25 15-31-1ZM-28 0Q-13-4 7 0");
const coil=new Path2D("M-14-2C-11-14 5-16 13-6C21 6 2 17-8 10C-18 0-5-10 4-6C12-1 2 7-4 4");
const clamp=t=>Math.max(0,Math.min(1,t));
const emboss=[[-12,-11,-7,-18],[-7,-11,-2,-18],[6,-11,11,-18]];
function surface(c,s,p,t){
  const f=faces[p.id];
  const colours=p.id===1?["#887655","#ae956c","#94845f"]:["#b3a489","#c8b99b","#aa9978"];
  path(c,f,linear(c,[-20,-18],[17,21],[[0,colours[0]],[.63,colours[1]],[1,colours[2]]]),rubbedEdge(s,p));
  if(t)grain(c,f,t);
  if(p.id===0){
    stroke(c,[[-14,-21],[-10,-14],[-19,-14]],"#796b55",1.1);
    stroke(c,[[-14,-20],[-10,-15],[-18,-14]],"#ded0aa",.8);
  }else if(p.id===1){
    oval(c,-12,-12,2.4,2.7,"#5e513d");oval(c,-12,-12,1.4,1.8,"#3c362c");
  }else{
    for(const x of [9,13])stroke(c,[[x,16],[x+4,12]],"#857658",1.4);
  }
}
function wire(c,shape,strength){
  c.globalAlpha=strength;
  c.strokeStyle="#795e40";c.lineWidth=2.9;c.stroke(shape);
  c.strokeStyle="#f4e4b1";c.lineWidth=1.65;c.stroke(shape);
}
function transmission(c,id,gain){
  const t=clamp((gain-.16)/.76);
  if(!t)return;
  c.save();c.translate(-offsets[id],0);
  if(id===1){wire(c,coil,t);c.restore();return;}
  c.globalAlpha=.65*t;c.fillStyle="#ecbb76";c.fill(gripPrint);
  c.strokeStyle="#957143";c.lineWidth=.8;c.stroke(gripPrint);
  for(const y of [0,2.5,5])stroke(c,[[-18,y+3],[-10,y],[0,y+1],[5,y-2]],"#d7a971",.75);
  wire(c,ladle,t);c.restore();
}
function cuts(c,p,gain){
  if(p.id!==2)return;
  const t=clamp((gain-.19)/.73);
  c.save();c.globalAlpha=t;
  for(const [x,y,a,b] of emboss){
    stroke(c,[[x-1.4,y+.8],[a-1.4,b+.8]],"#675137",2.15);
    stroke(c,[[x,y],[a,b]],"#ead8aa",1.4);
  }
  c.restore();
}
function registeredLight(c,s,p,box){
  c.save();
  c.beginPath();c.rect(box.x-p.x,box.y-p.y,box.w,box.h);c.clip();
  c.clip(faces[p.id]);transmission(c,p.id,s.shadowX);cuts(c,p,s.targetX);
  c.restore();
}
export function servingLeaves(c,s,t,left,right){
  const box=aperture(left,right);
  for(const p of s.props.slice(0,3)){
    c.save();c.translate(p.x,p.y);
    surface(c,s,p,t);registeredLight(c,s,p,box);c.restore();
  }
}
