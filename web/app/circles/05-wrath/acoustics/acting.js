import { oval,stroke } from "../../../cast/company/drawing.js";
import { lips } from "./geometry.js";

export function speakingPose(p,role,s){
  if(!s||s.pulse<=0)return p;
  const signal=Math.sqrt(s.pulse);
  if(s.role!==role){
    if(role==="ada"&&s.role==="remi"&&Math.abs(p.x-s.source[0])<450){
      p.head+=Math.sign(s.source[0]-p.x)*p.facing*.21*signal;
      p.far[1]+=(-49-p.far[1])*.84*signal;
    }
    return p;
  }
  const hand=role==="ada"?p.far:p.hand;
  hand[0]+=(8.5-hand[0])*signal;hand[1]+=(-55-hand[1])*signal;
  p.head+=.115*signal;p.lean+=1.45*signal;
  return p;
}
function leaf(c,p,amount,side){
  const [x,y]=p;
  c.save();c.translate(x,y-11);c.scale(side,1);
  stroke(c,[[-10,2],[-7,-2.6],[-5,-4.3]],"#91795c",1.9);
  const h=amount*8.5;
  c.beginPath();c.moveTo(-6,-3);c.quadraticCurveTo(1,-4-h*.42,9,-2.6-h);
  c.quadraticCurveTo(4,.7-h*.62,-4,.3);c.closePath();c.fillStyle="#bc9d78";c.fill();
  stroke(c,[[-5,-2],[1,-1.6-h*.38],[8,-2.8-h]],"#dcc6a0",1.02);
  oval(c,-5.8,-1.7,1.36,1.08,"#80634a");c.restore();
}
export function drawVellum(c,room){
  if(!room.started||!room.hearing?.phase||![30,31].includes(room.scene))return;
  const s=room.acoustics,at=room.scene-30;
  c.save();c.translate(-at*960,0);
  leaf(c,lips[at],s?.reeds[at]??0,at?1:-1);c.restore();
}
