import { oval,stroke } from "../../../cast/company/drawing.js";
import { image,piece,wood,rail } from "./pieces.js";
const pocket=[-81,-61,-49,-27,17,65];
export function channels(c,s){
  for(const shift of [-3,2]){
    for(let i=1;i<pocket.length;i++){
      const a=pocket[i-1],b=pocket[i];
      wood(c,[a,s.floor(a)+shift],[b,s.floor(b)+shift],2.4,"#927957");
    }
  }
  for(const x of [-112,-107,-60,-50,-32,-21,56,66]){
    stroke(c,[[x-2,s.floor(x)-.3],[x,s.floor(x)-2.6],[x+2,s.floor(x)-.2]],"#c0a785",1.2);
  }
}
function caster(c,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  if(!piece(c,"wheel",-5.1,-5.1,10.2,10.2)){
    oval(c,0,0,5,5,"#8a6b4f");stroke(c,[[-3.2,1.2],[3.2,-1.2]],"#ceb88d",1.5);
  }
  c.restore();
}
function tick(c,s){
  const drop=(1-s.tea/.88)*12;
  if(drop<.1)return;
  c.save();c.translate(s.x-22,rail(s,s.x-22)-1);c.rotate(.15);
  oval(c,0,0,drop*1.18,2.9,"rgba(86,64,47,.76)");c.restore();
  for(let n=0;n<3;n++){
    const x=s.x-8+n*2,y=s.rim+s.spill*(n*3.2+1);
    if(s.spill>.06)oval(c,x,y,1.1,2*s.spill,"#b7996f");
  }
}
function bolster(c,s){
  if(!s.route || s.rest<=0)return;
  const height=8*Math.min(1,s.rest*3);
  c.save();
  c.beginPath();c.moveTo(-22,-3);c.bezierCurveTo(-19,-height-4,-8,-height-6,-3,-height-3);
  c.quadraticCurveTo(0,-8,-2,-4);c.quadraticCurveTo(-12,-1,-22,-3);
  c.fillStyle="#b5a58b";c.fill();c.clip();
  const cloth=image("bed");
  if(cloth)c.drawImage(cloth,cloth.width*.32,cloth.height*.30,cloth.width*.22,cloth.height*.27,-23,-height-5,23,height+5);
  stroke(c,[[-22,-3],[-17,-height],[-9,-height-2],[-3,-height]],"#cebea1",.8);
  c.restore();
}
export function bed(c,s){
  caster(c,s.x-64,s.back,(s.x+77)*.18);caster(c,s.x-9,s.front,(s.x+77)*.18);
  c.save();c.translate(s.x,s.rim);c.rotate(Math.atan2(s.rim-s.rear,70));
  if(!piece(c,"bed",-74,-13,78,34)){
    wood(c,[-72,-11],[-70,18],3.9,"#96774d");wood(c,[0,-12],[0,19],4.4,"#b18c5c");
    wood(c,[-70,12],[-1,12],5.2,"#9e8057");
    stroke(c,[[-70,-4],[-52,-1],[-24,0],[-1,-3]],"#a49d8d",10.5);
    for(let i=1;i<12;i++)stroke(c,[[-70+i*5.8,-6],[-71+i*5.8,2]],"#587077",1);
  }
  bolster(c,s);c.restore();tick(c,s);
  stroke(c,[[s.x-19,rail(s,s.x-19)-3],[s.x-17,rail(s,s.x-17)-1],
    [s.x-9,rail(s,s.x-9)-1],[s.x-8,rail(s,s.x-8)-3]],"#b48b64",1.6);
}
export function line(c,s,p,keeper){
  const reel=[78,382],carriage=[18+(s.x+26)*.5,382];
  const pull=p?.kind===4003?[p.x,p.y]:carriage;
  const y=s.rim-9;
  const tending=s.route===0&&!s.dock?keeper.near:[s.x+18,(y+reel[1])*.5+3];
  stroke(c,[[s.x,y],tending,reel,pull],"#a28d68",1.45);
  stroke(c,[reel,[s.x+2,y+3]],"#87775b",1.2);
  oval(c,...reel,3.7,3.7,"#735f48");
  if(s.step===1&&s.x>=-29&&s.route===0)wood(c,[pull[0]-5,pull[1]],[pull[0]+5,pull[1]],3.5,"#b79a62");
}
