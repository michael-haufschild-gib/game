import { cut } from "./cuts.js";
import { clip, ferryOptics, lampHalf, rayAt, slideScale, wick } from "./fit.js";
import { clipFerry } from "../../../scenery/practicals/ferry-mask.js";
import { oval, stroke } from "../../../cast/company/drawing.js";

const linen="M538 253Q607 260 700 251L698 376 680 379 641 376 601 380 535 375Z";
export function outline(c,pts){
  c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();
}
export function beamMask(c,f,left,right){
  const ray=x=>rayAt(f,x),half=x=>lampHalf(f,x);
  outline(c,[[left,ray(left)-half(left)],[right,ray(right)-half(right)],
    [right,ray(right)+half(right)],[left,ray(left)+half(left)]]);
  c.clip();
  clipFerry(c,ferryOptics(f),wick[0],wick[1],1);
}
function crowd(c,time,small=false){
  // The two long slips move in opposite slots in the glass. Their skin,
  // joints and raised hands have exactly the same outline as their shadows.
  const strike=.5+.5*Math.cos(time*2.05),left=574+10*strike,right=632-9*strike;
  c.save();c.globalAlpha*=.58;
  cut(c,"accuser",[543+3*strike,274,39,50],true);
  cut(c,"answer",[661-3*strike,275,37,49],true);c.restore();
  cut(c,"accuser",[left,262,56,89],!small);
  cut(c,"answer",[right,265,61,88],!small);
}
function crank(c,t){
  const a=t*2.05,x=424,y=383,reach=5.7,cs=Math.cos(a),sn=Math.sin(a);
  oval(c,x,y,7.4,7.4,"#967a58");oval(c,x,y,6.2,6.2,"#635347");
  for(let i=0;i<6;i++){
    const b=a+i*Math.PI/3;
    stroke(c,[[x+2*Math.cos(b),y+2*Math.sin(b)],[x+8*Math.cos(b),y+8*Math.sin(b)]],"#b4946a",1.5);
  }
  // One pin in the wheel, two opposite ends of a rocking beam. The tabs
  // seen through the brass slots belong to the same two painted slides.
  const edge=.5+.5*cs;
  stroke(c,[[x+reach*cs,y+reach*sn],[430+2.15*edge,365],[431+2.15*edge,361]],"#957a59",1.3);
  stroke(c,[[430+2.15*edge,365],[437,366],[444-1.9*edge,367],[449-1.9*edge,358]],"#b89b73",.95);
  oval(c,437,366,1.1,1.1,"#d2b183");
}
function shutter(c,s){
  c.save();c.translate(...wick);c.scale(slideScale,slideScale);c.translate(-wick[0],-wick[1]);
  c.fillStyle="#6a614e";c.fillRect(536,249,165,5);c.fillRect(536,353,165,4);
  c.fillStyle="rgba(161,136,94,.28)";c.fillRect(536,254,165,99);
  crowd(c,s.reducedMotion?0:s.time,true);c.restore();
}
export function glassLantern(c,s,fit){
  const [x,y]=wick,{angle,lever}=fit;
  stroke(c,[[x+27,407],[x+32,344],[x+40,344]],"#614a38",3);
  stroke(c,[[lever.x+3,lever.y],[x+4,lever.y],[x+23,y+Math.sin(angle)*23]],"#a48155",1.5);
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle="#695343";outline(c,[[2,-7],[22,-6],[28,-9],[28,8],[23,5],[3,6]]);c.fill();
  stroke(c,[[2,-7],[21,-6],[28,-9]],"#cea46c",1.6);
  oval(c,27,0,1.5,4.9,"#f7d392");c.restore();
  crank(c,s.reducedMotion?0:s.time);shutter(c,s);
}
function litLinen(c,f){
  const g=c.createLinearGradient(559,rayAt(f,clip[0])-38,559,rayAt(f,clip[0])+42);
  g.addColorStop(0,"rgba(230,166,92,.22)");g.addColorStop(.45,"rgba(253,202,135,.72)");
  g.addColorStop(.87,"rgba(234,178,103,.48)");g.addColorStop(1,"rgba(217,156,93,.18)");
  c.fillStyle=g;c.fillRect(527,244,183,139);
}
export function crowdOnSheet(c,s,f,site){
  c.save();c.translate(-site.x,-site.y);beamMask(c,f,site.x-30,site.x+55);
  crowd(c,s.reducedMotion?0:s.time);c.restore();
}
export function shadowLinen(c,s,f){
  const leaf=new Path2D(linen);
  c.save();c.fillStyle="rgba(119,103,87,.52)";c.fill(leaf);c.clip(leaf);
  for(let x=539;x<701;x+=9)stroke(c,[[x,250],[x+1,292],[x-3,374]],"rgba(202,179,155,.13)",.67);
  c.save();beamMask(c,f,530,705);litLinen(c,f);
  crowd(c,s.reducedMotion?0:s.time);c.restore();c.restore();
  stroke(c,[[513,248],[539,253],[608,257],[700,251],[720,245]],"#594a3a",1.45);
  stroke(c,[[536,374],[603,380],[644,377],[698,376]],"#a89777",1.1);
}
// These two slotted brass cheeks live on the ferry. The same aperture
// vertices are back-projected onto the rubbed sheet in testimony-paper.
export function sights(c,f){
  for(const w of f.windows){
    stroke(c,[[w.x-3,w.seat+18],[w.x-3,w.seat-18],[w.x+3,w.seat-18]],"#66513d",2);
    c.fillStyle="#745e48";
    for(const [l,t,r,b] of [w.crown,w.flap])c.fillRect(l,t,r-l,b-t);
    stroke(c,[[w.x+2,w.y+w.half],[w.x+6,w.seat+11],[w.x+6,w.seat+19]],"#725b42",1);
    oval(c,w.x+6,w.seat+20,1.7,2.6,"#b99866");
    stroke(c,[[w.x-3,w.y-w.half],[w.x+3,w.y-w.half]],"#c2a67a",2);
    stroke(c,[[w.x-3,w.y+w.half],[w.x+3,w.y+w.half]],"#d1b48e",2);
  }
}
