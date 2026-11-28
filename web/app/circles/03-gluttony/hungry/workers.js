import { oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { sleeve } from "../../../cast/ensemble/sleeve.js";
import { cutout,patch,stock } from "./pieces.js";
function joint(a,b,length,sign){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
  const h=sign*Math.sqrt(Math.max(0,length*length-d*d/4));
  return [(a[0]+b[0])/2-dy/d*h,(a[1]+b[1])/2+dx/d*h];
}
function arm(c,from,to,near,role){
  const hinge=joint(from,to,18,near?1:-1);
  const guard=role==="vica",textile=stock(role+"-coat");
  sleeve(c,textile,from,hinge,[3.75,2.95],near?"#6b5849":"#55483d");
  const cuff=hinge.map((v,i)=>v+(to[i]-v)*.83);
  sleeve(c,textile,hinge,cuff,[2.95,1.95],guard?"#8e816e":"#826c57");
  stroke(c,[cuff,to],guard?"#a99a80":"#9d795a",2.9);
  oval(c,...to,3,2.2,guard?"#cec1a3":"#b2916c");
  if(guard)stroke(c,[[to[0]-3,to[1]-4],[to[0]+1,to[1]-3]],"#756958",1.15);
}
function leg(c,hip,sole,front){
  const knee=joint(hip,sole,18,1);
  stroke(c,[hip,knee],front?"#4a4340":"#49423b",6.5);
  stroke(c,[knee,sole],front?"#81745d":"#6a6152",4.2);
  stroke(c,[sole,[sole[0]+5,sole[1]]],"#403b32",3.8);
}
function profile(c,role,face,x,y,a){
  c.save();c.translate(x,y);c.rotate(a);
  c.scale(role==="vica"?-1:1,1);
  if(!cutout(c,role+"-head",[-9,-17,18,21])){
    oval(c,0,-7,6,9,role==="vica"?"#bba580":"#b38762");
    stroke(c,[[-6,-11],[0,-16],[5,-13]],face,4.8);
  }
  c.restore();
}
function body(c,role,p){
  c.save();c.translate(p.x,p.y);c.scale(p.facing*p.scale,p.scale);
  const local=pt=>[(pt[0]-p.x)/(p.facing*p.scale),(pt[1]-p.y)/p.scale];
  const hip=[p.lean*.3,-28+p.crouch];
  leg(c,hip,[-7-p.stance,-1],false);leg(c,[hip[0]+1,hip[1]],[5+p.stance,-.3],true);
  const shoulder=[p.lean,-51+p.crouch];
  arm(c,[shoulder[0]-4,shoulder[1]+1],local(p.far),false,role);
  c.save();c.translate(shoulder[0],shoulder[1]);
  if(role==="vica")c.scale(-1,1);
  if(!cutout(c,role+"-coat",[-11,-2,23,47])){
    patch(c,[[-7,-2],[7,-2],[8,15],[13,40],[-11,41],[-6,17]],role==="vica"?"#6b6d5b":"#5d514d","#887863");
  }
  c.restore();
  profile(c,role,role==="vica"?"#686b6a":"#a18c60",shoulder[0],shoulder[1]-3,p.head);
  arm(c,[shoulder[0]+3,shoulder[1]],local(p.hand),true,role);
  c.restore();
}
export function worker(c,role,p){
  performer(c,p.x,p.y,p.scale,surface=>body(surface,role,p));
}
