import { oval,stroke } from "../../../cast/company/drawing.js";
import { layProfile } from "./cuts.js";
import { fetchCut } from "./stock.js";

const tints={hood:"#66543a",door:"#824934",louver:"#695c4a",pan:"#6d5747",tongue:"#8c6749",
  book:"#b69d77",card:"#c9b99a",stand:"#806848"};
function straps(c){
  for(const y of [.13,.48,.85])stroke(c,[[.02,y],[.44,y+.015]],"#443a30",.032);
  for(const x of [.27,.62])stroke(c,[[x,.03],[x+.015,.98]],"#593c2c",.016);
  c.strokeStyle="#c3a077";c.lineWidth=.035;c.beginPath();c.ellipse(.88,.84,.067,.095,0,0,Math.PI*2);c.stroke();
}
function aperture(c){
  for(const y of [.13,.31,.5,.69,.86]){
    stroke(c,[[.055,y+.045],[.947,y+.045]],"#372f2b",.092);
    stroke(c,[[.065,y],[.946,y]],"#a68e70",.018);
  }
}
function handwriting(c){
  stroke(c,[[.50,.15],[.51,.90]],"#634f3a",.025);
  for(const row of [.30,.43,.56,.70]){
    stroke(c,[[.065,row],[.22,row-.025],[.42,row+.01]],"#7c674f",.018);
    stroke(c,[[.58,row+.035],[.75,row-.025],[.91,row-.025]],"#7c674f",.018);
  }
  oval(c,.51,.56,.041,.068,"#362e26");
}
function firstPrint(c,a){
  layProfile(c,a);
  c.fillStyle=tints[a.key];c.fill("evenodd");c.strokeStyle="#b69a70";c.lineWidth=.8;c.stroke();
  c.clip("evenodd");c.scale(a.w,a.h);
  if(a.key==="door")straps(c);
  if(a.key==="louver")aperture(c);
  if(a.key==="book")handwriting(c);
  if(a.key==="card")oval(c,.51,.14,.026,.043,"#645742");
  if(a.key==="tongue")oval(c,.84,.51,.099,.22,"#342e28");
  if(a.key==="hood")oval(c,.96,.56,.042,.37,"#3a3028");
  if(a.key==="pan")stroke(c,[[.04,.29],[.87,.29],[.98,.27]],"#aa896a",.038);
}
export function printPiece(c,a){
  c.save();c.translate(a.x,a.y);c.rotate(a.angle);c.scale(a.mirror,1);c.translate(-a.ax*a.w,-a.ay*a.h);
  const piece=fetchCut(a.key);
  if(piece)c.drawImage(piece.image,0,0,a.w,a.h);
  else firstPrint(c,a);
  c.restore();
}
