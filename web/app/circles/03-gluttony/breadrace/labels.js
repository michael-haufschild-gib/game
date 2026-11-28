import { oval,stroke } from "../../../cast/company/drawing.js";
import { lettering } from "./words.js";
import { grains } from "./pocket.js";
import { border,chuteEdge,tagEdge } from "./outlines.js";

export function tradeCut(c,x,y,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale);
  for(const offset of [-4,-1.8,2.5])stroke(c,[[offset,-2.4],[offset+1.1,.5]],"#493927",.9);
  c.restore();
}
export function sackLabel(c,prop,index,opened){
  c.save();c.translate(prop.x,prop.y);
  stroke(c,[[-11,-15],[-9,-6],[-2,-1]],"#a68b60",1.2);
  c.fillStyle="#c3af89";c.fillRect(-11,-4.5,24,8);
  if(index===0)tradeCut(c,-1,0,1.3);
  c.save();if(opened)c.rotate(-.82);
  border(c,tagEdge);
  c.fillStyle="#bfa171";c.fill();c.strokeStyle="#4b3626";c.lineWidth=.9;c.stroke();
  oval(c,-4.8,-.1,1.15,1.15,"#443528");
  c.fillStyle="#30291e";c.font="bold 10px Georgia";c.textAlign="center";
  c.fillText(lettering[index],13,3.3,30);c.restore();c.restore();
}
export function sackMouth(c,p,index,opened){
  stroke(c,[[p.x-10,p.y-15],[p.x-1,p.y-12],[p.x+8,p.y-15]],"#b59a6d",1.2);
  if(opened)grains(c,index+1,p.x+4,p.y-17,1.1);
}
export function woodenFeed(c,s){
  const p=s.props[13],r=s.breadrace;
  c.save();c.translate(p.x,p.y);
  border(c,chuteEdge);
  c.fillStyle="#705844";c.fill();c.strokeStyle="#aa9168";c.lineWidth=1.4;c.stroke();
  oval(c,-1,-7,18,4.6,"#443b2c");
  for(const x of [-11,-4,4,11])stroke(c,[[x,-4],[x*.46,11]],"#927856",.9);
  stroke(c,[[-1,13],[6,13],[5,20],[1,22]],"#b49e79",1.75);
  if(r?.feeding)grains(c,2,2,r.inlet>.008?18+r.sections[0].drift*9:12,.8);
  c.restore();
}
