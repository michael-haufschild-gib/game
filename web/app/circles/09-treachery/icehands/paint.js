import { oval,stroke } from "../../../cast/company/drawing.js";
import { castHands,walnut } from "./wool.js";
import { cutaway,gutter,sortingBench,surface,wood } from "./wood.js";

function rail(c,s){
  const iron=43-99*s.trim,x=-96+35*s.trim,railY=406;
  const y=surface(s,iron)-5;
  wood(c,[-102,railY+2],[-58,railY+2],3);
  stroke(c,[[x,railY+1],[-104,railY+3],[-104,446],[iron,448],[iron,y]],"#a49a7d",1.1);
  oval(c,-104,446,3.8,3.8,"#776e57");
  c.fillStyle="#4d504c";c.fillRect(iron-8,y-5,16,9);
  stroke(c,[[iron-7,y-4],[iron+7,y-4]],"#adb1a1",1.6);
  wood(c,[x-5,railY],[x+6,railY-1],5);
}
function visible(room,kind){
  const p=room.props?.find(f=>f.kind===kind&&f.visible&&f.state===1);
  return p?[p.x+(room.scene-59)*960,p.y]:null;
}
function pin(c,r,s){
  const ax=-17,py=surface(s,ax)-39;
  const [x,y]=visible(r,4103)??[ax,py],lip=py-(s.left-s.right)*.95;
  wood(c,[47,surface(s,47)-1],[-34,lip+3],3.2);
  wood(c,[-35,lip-6],[-35,lip+7],3.7);
  stroke(c,[[-38,lip+1],[-32,lip+1]],"#d8b892",1.3);
  wood(c,[x-6,y+1],[x+11,y-.4],5.4);
  for(const at of [-3,1,5])stroke(c,[[x+at,y-1],[x+at+.6,y+2]],"#ccbda1",.9);
  if(s.bruise===1||s.bruise===-1)stroke(c,[[-37,lip+4*s.bruise],[-32,lip+4*s.bruise]],"#f1d5ad",1.4);
}
function cuff(c,r,s){
  const y=surface(s,14)-36,grey=[s.greyPalmX,s.greyPalmY],end=visible(r,4104)??[68,surface(s,47)-41];
  const sag=s.route===0?Math.max(0,(s.left-s.right)*.74):7;
  stroke(c,[[-19,y-3],[-5,y-4],[11,y-1],[31,y+2]],"#535962",8.1);
  stroke(c,[[-19,y-4],[2,y-3],[21,y],[31,y+1]],"#a0a29d",1.5);
  c.save();c.setLineDash([2.2,2.4]);
  stroke(c,[[-18,y-1],[7,y+1],[30,y+3]],"#c2a599",1.15);c.restore();
  const start=s.route===2?grey:[31,y+2],to=s.route===2?[38,420]:end;
  stroke(c,[start,[.5*(start[0]+to[0]),Math.max(start[1],to[1])+sag],to],"#c5aaa0",1.65);
  oval(c,...to,3.3,2.4,"#bba993");
}
function held(s){
  const a=[s.bluePalmX,s.bluePalmY-1.7],b=[s.greyPalmX,s.greyPalmY-1.7];
  if(s.rolling===1)return [s.nut,s.nutY-3.1];
  if(s.rolling===2)return b;
  if(s.turn<1)return s.turn<.5?b:a;
  const owner=s.transfer>0 && s.transfer<=.5?1-s.holder:s.holder;
  return owner===1?b:a;
}
function furniture(c,s,from,to){
  if(from<103 && to> -137){cutaway(c,s);if(!s.route)rail(c,s);}
  gutter(c,from,s.route?to:Math.min(to,115));
  if(from===960 && s.walk>1000)sortingBench(c,s);
  if(s.route===2 && from===0){
    const y=419;
    stroke(c,[[36,y-9],[38,y+4],[44,y+6],[51,y-1]],"#73675f",5);
    stroke(c,[[36,y-10],[40,y-6],[50,y-2]],"#bca593",1.2);
  }
}
function cloth(c,r,s){
  if(!s.route){pin(c,r,s);cuff(c,r,s);return;}
  if(s.route===1){
    stroke(c,[[s.bluePalmX-4,s.bluePalmY+2],[s.bluePalmX+4,s.bluePalmY+5],
      [s.greyPalmX-4,s.greyPalmY+5],[s.greyPalmX+2,s.greyPalmY+2]],"#687078",4.8);
  }else{
    stroke(c,[[s.greyX-8,s.greyY-29],[s.greyX-1,s.greyY-22],[s.greyX+10,s.greyY-25]],"#8f8178",5.6);
    stroke(c,[[s.greyX+7,s.greyY-26],[s.greyX+13,s.greyY-19],[s.greyX+16,s.greyY-23]],"#c1a99b",1.3);
  }
  const [x,y]=held(s);
  walnut(c,x,y,s.rolling===1?s.nut/4.1:0);
}
export function drawIceHands(c,r){
  const s=r.icehands;
  if(!s || !r.started || r.scene<58 || r.scene>60)return;
  const from=(r.scene-59)*960,to=from+960;
  c.save();c.translate(-from,0);
  c.save();c.beginPath();c.rect(from,0,960,540);c.clip();
  furniture(c,s,from,to);c.restore();
  castHands(c,s,from,to);
  c.save();c.beginPath();c.rect(from,0,960,540);c.clip();cloth(c,r,s);c.restore();
  c.restore();
}
