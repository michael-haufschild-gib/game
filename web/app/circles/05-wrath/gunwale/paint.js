import { oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { blocking,fisher } from "./crew.js";
import { bailing } from "./handover.js";
import { clamp,cover,creel,fish,mix,pad,piece,pin } from "./pieces.js";
function timber(c,a,b,w,light){
  stroke(c,[a,b],"#392f29",w+1.7);stroke(c,[a,b],light,w);
}
function dock(c,s){
  const lip=pin(s,0,21)[1];c.save();
  c.beginPath();c.moveTo(-231,lip+5);c.bezierCurveTo(-142,lip-2,-63,lip+4,14,lip+1);
  c.lineTo(188,lip-1);c.lineTo(179,414);c.lineTo(-220,415);c.closePath();
  const wash=c.createLinearGradient(0,lip-4,0,417);
  wash.addColorStop(0,"rgba(91,96,78,.74)");wash.addColorStop(.54,"rgba(58,61,53,.79)");
  wash.addColorStop(1,"rgba(49,42,35,.87)");c.fillStyle=wash;c.fill();
  for(let i=0;i<27;i++){
    const x=-220+i*15,y=lip+2+(i*7)%15;
    stroke(c,[[x,y],[x+3,y-.4],[x+8+(i%5),y+.2]],i%2?"#747464":"#636656",.58);
  }
  for(const n of [-209,-189,159,176])timber(c,[n,400],[n+2,421],3.3,"#716656");
  timber(c,[-224,398],[-182,397],3.7,"#948571");timber(c,[119,416],[182,416],5.3,"#887867");
  timber(c,[150,416],[149,361],2.4,"#99805f");stroke(c,[[149,363],[145,366],[146,370]],"#b29e7a",1.1);
  stroke(c,[[-216,388],[-206,395],[-200,385]],"#b2a38b",3);
  c.restore();
}
function hull(c,s){
  c.save();const xy=pin(s,-220,0);c.translate(...xy);c.rotate(Math.atan(s.heel));
  if(!piece(c,"punt",0,-8,369,40)){
    c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(83,2,297,1,369,-6);
    c.lineTo(347,20);c.quadraticCurveTo(162,38,23,24);c.closePath();c.fillStyle="#4a4033";c.fill();
    stroke(c,[[1,-7],[54,-2],[213,2],[304,0],[368,-6]],"#a9543e",5.3);
    stroke(c,[[19,13],[78,18],[171,18],[297,12],[357,5]],"#786d5a",1.5);
  }
  c.restore();
}
function strakes(c,s){
  for(const x of [-205,18]){
    const a=pin(s,x-13,8),b=pin(s,x+12,8);
    for(const dx of [-9,8])timber(c,pin(s,x+dx,1),pin(s,x+dx,9),2.3,"#776351");
    timber(c,a,b,5.4,s.braced?"#855142":"#b36048");
    for(const dx of [-9,8])oval(c,...pin(s,x+dx,8),1.2,1.2,"#d6ab78");
  }
}
function well(c,s){
  const [x,y]=pin(s,40,6),width=58;
  c.save();c.translate(x,y);c.rotate(Math.atan(s.heel));
  c.beginPath();c.moveTo(-2,-7);c.quadraticCurveTo(14,-11,44,-9);c.lineTo(59,-6);
  c.lineTo(55,10);c.quadraticCurveTo(33,16,3,12);c.closePath();
  const stain=c.createLinearGradient(0,-8,0,13);
  stain.addColorStop(0,"#342e26");stain.addColorStop(.45,"#514b39");stain.addColorStop(1,"#39362c");
  c.fillStyle=stain;c.fill();c.save();c.clip();
  const level=9-10*s.water;
  c.fillStyle="rgba(116,126,99,.68)";c.fillRect(-2,level,width+3,16-level);
  for(let i=0;i<7;i++){
    const u=3+i*8;
    stroke(c,[[u,-8],[u-1,-1]],"#8c7758",.85);
    stroke(c,[[u,level+2+i%3],[u+4,level+1.8+i%3]],"#a4a18a",.65);
  }
  for(let i=0;i<3;i++)oval(c,28+i*7,4,2.3,1.9,"#221f19");
  c.restore();
  stroke(c,[[-3,-6],[10,-9],[43,-10],[60,-6]],"#a48260",1.7);
  stroke(c,[[-2,-5],[4,12],[31,14],[55,10],[59,-5]],"#907252",1.55);c.restore();
}
function life(c,s,r,crew){
  const t=r.reducedMotion?0:r.time??0;
  for(let i=0;i<3;i++){
    const leaving=clamp((s.after-.17-i*.035)/.17),turn=t*(.92+i*.09)+i*2.3;
    const a=pin(s,56+i*10+3*Math.sin(turn),12-s.water*5+Math.sin(turn+i)*1.6);
    const free=[122+14*i+17*Math.sin(turn*.71),412+2*i+1.7*Math.cos(turn)];
    const b=s.route===2?[crew.basketHand[0]+i*4-4,crew.basketHand[1]+8]:free;
    if(s.route===2&&s.after>.39)continue;
    const x=mix(a[0],b[0],leaving),y=mix(a[1],b[1],leaving)-7*Math.sin(Math.PI*leaving);
    fish(c,x,y,0.72+.13*i,.17*Math.sin(turn+leaving*4),Math.cos(turn)>.15?1:-1);
  }
}
function fittings(c,r,s,crew){
  const id=k=>r.props.find(p=>p.kind===k);
  const origin=(r.scene-33)*960;
  const at=p=>[p.x+origin,p.y];
  const palm=crew.bodies[1].hand;
  if(!s.route){
    pad(c,palm,s.wake>.22);
    const board=id(3803);if(board?.visible)cover(c,at(board),-.11);
    const pot=id(3805);if(pot?.visible)creel(c,...at(pot),false);
    if(!pot?.visible&&r.scene===33)creel(c,149,377,false);
  }else{
    const close=clamp((s.after-.21)*3);
    const face=pin(s,74,10);
    cover(c,[face[0],face[1]-2*(1-close)],-.11*(1-close));pad(c,pin(s,100,0),true);
    if(s.route===2)creel(c,...crew.basketHand,s.after>.39);
    else creel(c,149,377,false);
  }
}
function water(c,s,r){
  if(!s.wake)return;
  const t=r.reducedMotion?.38:r.time??0,p=pin(s,74,10);
  const wet=clamp(s.wake*1.6),shoe=pin(s,-110+s.walk*119,16);
  if(s.head>28 && !s.braced){
    const reach=mix(p[0]-8,shoe[0]+5,wet);
    stroke(c,[[p[0]-5,p[1]+7],[p[0]-16,p[1]+10],[reach,pin(s,reach-s.slide,17)[1]]],"rgba(160,143,112,.70)",1.8);
  }
  for(let n=0;n<8;n++){
    const u=(t*2.1+n/8)%1,flow=s.wake*(.42+Math.abs(s.head)*.008);
    const x=p[0]-u*(12+flow*57),y=p[1]-u*flow*11+u*u*19;
    stroke(c,[[x,y],[x-2.1*flow,y+1.1]],"#ab9b7d",1.5);
  }
}
function rowing(c,s,crew){
  if(s.route!==1)return;
  if(s.after<.77){
    const scoop=bailing(s),[x,y]=scoop.hand;
    c.save();c.translate(x,y);c.rotate(scoop.tilt);
    timber(c,[-1,0],[7,2],2.2,"#a08760");
    oval(c,12,2,6.7,3.6,"#a3835b");oval(c,12,.9,5.4,1.7,"#494a3c");c.restore();
    if(scoop.stream>.12)stroke(c,[[x+5,y+9],[x+7,y+16],[x+8,y+11+13*scoop.stream]],"#adab8f",1.8);
  }
  if(s.after<.68)return;
  for(const o of [crew.port,crew.starboard]){
    timber(c,o.grip,o.blade,2.1,"#ae8b60");
    const x=o.blade[0],y=o.blade[1];
    stroke(c,[[x-2,y-2],[x+1,y+.5],[x+5,y+3]],"#ac9880",3.9);
  }
}
export function drawGunwale(c,r){
  const s=r.gunwale;if(!r.started||!s)return;
  const offset=(r.scene-33)*960,crew=blocking(s,r);
  c.save();c.beginPath();c.rect(0,0,960,540);c.clip();c.translate(-offset,0);
  dock(c,s);
  for(const [i,p]of crew.bodies.entries()){
    performer(c,p.x,p.feet,1.16,ctx=>fisher(ctx,i,p));
  }
  hull(c,s);strakes(c,s);well(c,s);life(c,s,r,crew);rowing(c,s,crew);fittings(c,r,s,crew);water(c,s,r);
  c.restore();
}
