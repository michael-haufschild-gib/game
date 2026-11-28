import { carryBasket,collect } from "./handover.js";
import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { sleeve } from "../../../cast/ensemble/sleeve.js";
import { image,piece,pin,mix,clamp } from "./pieces.js";
const pigments=[
 {coat:"#a47642",shade:"#6e5038",shirt:"#b9aa8d",flesh:"#b48970",leg:"#66534b"},
 {coat:"#727764",shade:"#4d554b",shirt:"#bfbaa4",flesh:"#ae8568",leg:"#4e5150"},
];
function arm(c,start,toward,dye,far,art){
  const dx=toward[0]-start[0],dy=toward[1]-start[1],length=Math.max(.1,Math.hypot(dx,dy));
  const elbow=[start[0]+.49*dx-7*dy/length,start[1]+.49*dy+7*dx/length];
  sleeve(c,art,start,elbow,[4.4,3.3],far?dye.shade:dye.shirt);
  limb(c,elbow,toward,3.2,1.8,far?dye.shade:dye.flesh);
  stroke(c,[[elbow[0],elbow[1]+1],[toward[0]-.7,toward[1]+.6]],"#866a56",.6);
  oval(c,...toward,3,1.8,dye.flesh);
  stroke(c,[[toward[0],toward[1]-.7],[toward[0]+3.1,toward[1]-.5]],"#c6a78b",.85);
}
function foot(c,p,n,dye){
  const phase=p.gait+n*Math.PI,step=Math.sin(phase)*5.6*p.walk,inner=n?1:-1;
  const sole=[inner*(6+p.sit*5)+step,-Math.max(0,Math.cos(phase))*3.8*p.walk];
  const hip=[-1,-30+10*p.sit],knee=[mix(hip[0],sole[0],.51)+p.sit*10,-15+p.sit*2];
  limb(c,hip,knee,5.8,3.5,dye.leg);limb(c,knee,sole,3.6,2,dye.shade);
  stroke(c,[[sole[0]-2,sole[1]],[sole[0]+5,sole[1]+.5]],"#342f2c",3.3);
}
function dress(c,i,p,dye,top){
  const name=i?"berto":"vanna";
  if(!piece(c,name+"-coat",-13,top-2,26,37)){
    c.fillStyle=dye.coat;c.beginPath();c.moveTo(-8,top);c.lineTo(7,top-1);
    c.lineTo(11,top+32);c.lineTo(-13,top+33);c.closePath();c.fill();
  }
  c.save();c.translate(0,top-1);c.rotate(p.head);
  if(i)c.scale(-1,1);
  if(!piece(c,name+"-head",-8,-20,17,22))oval(c,1,-10,6.2,9.3,dye.flesh);
  c.restore();
}
export function fisher(c,i,p){
  const dye=pigments[i],top=-53+12*p.sit,art=image((i?"berto":"vanna")+"-coat");
  const near=[(p.hand[0]-p.x)*p.face,p.hand[1]-p.feet],far=[(p.far[0]-p.x)*p.face,p.far[1]-p.feet];
  c.save();c.translate(p.x,p.feet);c.scale(p.face,1);
  foot(c,p,0,dye);foot(c,p,1,dye);
  arm(c,[-4,top+5],far,dye,true,art);dress(c,i,p,dye,top);
  arm(c,[4,top+5],near,dye,false,art);c.restore();
}
function rower(s,i,t){
  const beat=Math.sin(t*(i?1.25:1.07)+i*1.9),stroke=Math.sin(s.stroke*Math.PI/1.45);
  const grip=pin(s,i?67+12*beat:-82+13*beat,-11+4*stroke-2*beat);
  const blade=[grip[0]+(i?-1:1)*(48+6*beat),grip[1]+24-9*beat];
  return {grip,blade};
}
function places(s,reached){
  const rowing=s.route===1,basket=s.route===2;
  const base=pin(s,-110+s.walk*119,17),bx=pin(s,107,11);
  const left=[mix(base[0],rowing?pin(s,-88,0)[0]:114,reached),mix(base[1],basket?416:base[1],reached)];
  const right=[mix(bx[0],basket?173:pin(s,65,0)[0],reached),mix(bx[1],basket?416:bx[1],reached)];
  return {base,left,right};
}
export function blocking(s,r){
  const t=r.reducedMotion?0:r.time??0,a=clamp(s.after),rowing=s.route===1;
  const reached=clamp((a-.28)/.72);
  const beat=r.reducedMotion?.22:s.knock,turn=clamp(1-Math.abs(beat-.35)*8);
  const {base,left,right}=places(s,reached);
  const basketHand=carryBasket(s);
  const port=rower(s,0,t),starboard=rower(s,1,t);
  const west=pin(s,-110+119*s.walk,-14+18*turn*(1-s.walk));
  const atPad=pin(s,74,10-13*s.wake-4*clamp(1-Math.abs(s.knock-.62)*11)*(1-s.walk));
  const vHand=s.walk>.97?pin(s,30,-12):[base[0]+15,west[1]];
  const strokeHand=rowing?port.grip:[basketHand[0]-12,basketHand[1]+2];
  const otherHand=rowing?starboard.grip:[basketHand[0]+11,basketHand[1]+3];
  const join=(u,v)=>[mix(u[0],v[0],reached),mix(u[1],v[1],reached)];
  const bodies=[body(left,1,join(vHand,strokeHand),s,0),body(right,-1,join(atPad,otherHand),s,1)];
  const hands={basketHand,port,starboard};
  collect(s,bodies,hands);
  return {bodies,...hands};
}
function body(feet,face,hand,s,i){
  const walking=s.walk,transfer=s.after>.29&&s.after<.96;
  const walk=Number((!i && walking>0.01&&walking<.98)||transfer);
  const sit=i?.73-.29*s.after:.28+.51*s.after*Number(s.route===1);
  return {x:feet[0],feet:feet[1],face,hand,far:[feet[0]+face*(10+5*s.after),feet[1]-34+sit*5],
    head:i?-.09:.08,walk,gait:(walking*118+s.after*77+i*7)*.23,sit};
}
