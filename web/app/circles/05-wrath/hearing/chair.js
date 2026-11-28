import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { brass,shape,taper } from "../../02-lust/promptwalk/hardware.js";
import { overseer } from "./company.js";

function sheet(c,x,y,heard){
  shape(c,`M${x-12} ${y-4} l20 -2 5 6 -22 4Z`,"#c7b498","#887864");
  for(const k of [-1,1.5,3.6])stroke(c,[[x-8,y+k],[x+8,y+k-2]],"#8e806e",.6);
  if(heard)stroke(c,[[x-9,y+1],[x-6,y-.8],[x-4,y+.7],[x-1,y-.9],[x+4,y+.1],[x+8,y-2]],"#493a35",1.2);
}
function shafts(c,s){
  const bearing=s.chair*59;
  stroke(c,[[762,336],[765,321],[783,310]],"#463a31",4.2);
  stroke(c,[[944,408],[949,396],[961,380],[976,370]],"#534338",4.4);
  stroke(c,[[762,336],[765,321],[783,310]],"#ac8a67",1.25);
  stroke(c,[[944,408],[949,396],[961,380],[976,370]],"#ac8a67",1.25);
  stroke(c,[[783,319],[794,329],[820+bearing,320],[941,359],[976,361]],"#7a6450",1.7);
}
function witness(c,aperture){
  if(aperture<=0)return;
  c.save();c.beginPath();c.rect(-10,-9,21*aperture,19);c.clip();
  c.fillStyle="#5d5e51";c.fillRect(-10,-9,21,19);
  shape(c,"M-5 -7 Q-8 -4 -5 -1 L-3 1 3 1 6 -2 4 -4 2 -4 1 -7Z","#c6a587","#876e5d");
  shape(c,"M-7 6 -2 0 2 1 4 5 9 3 10 8 -8 9Z","#a5947e","#d1bfa3");
  stroke(c,[[2,5],[5,6],[9,5]],"#995e52",1.3);
  c.restore();
}
function reflection(c,[x,y],mask,ear,passed,side){
  c.save();c.translate(x,y);
  oval(c,0,0,15,11.5,"#584638");oval(c,0,0,13.6,10.2,"#ad8c60");
  c.save();c.beginPath();c.ellipse(0,0,11.7,8.4,0,0,Math.PI*2);c.clip();
  c.fillStyle="#302e2a";c.fillRect(-13,-10,26,20);
  shape(c,"M-11 8 -7 0 0 -3 8 -2 12 7Z",passed?"#77765c":"#9d5146");
  stroke(c,[[-5,3],[1,-2],[6,1]],"#d3c4a7",3);
  if(mask>0){
    c.save();c.scale(side,1);c.translate(-25+mask*26,0);
    shape(c,"M-13 -10 9 -10 13 10 -9 10Z","#423f38","#aa8f6d");c.restore();
  }
  witness(c,ear);
  c.restore();stroke(c,[[-10,5],[-3,8],[7,6]],"#e0c49b",1.2);c.restore();
}
export function chair(c,s,ink){
  shape(c,"M817 371 818 297 Q824 282 839 280 L881 280 Q898 281 905 297 L903 371Z","#503a34","#86664d",ink);
  shape(c,"M825 368 827 298 Q842 277 873 287 L896 298 898 371Z","#684039","#a07858",ink);
  for(const x of [817,904])timber(c,[x,297],[x,382],5.7,ink);
  taper(c,901,308);overseer(c,s);
  timber(c,[825,363],[898,362],5,ink);sheet(c,872,358,s.phase===5);
  timber(c,[817,323],[882,323],3.5,ink);shafts(c,s);
  const x=820+59*s.chair;
  stroke(c,[[x-8,323],[x+7,316]],"#554132",6.5);
  stroke(c,[[x-8,322],[x+7,315]],"#c2a276",3.1);rivet(c,x+1,320,1.6);
  reflection(c,[783,310],s.westMask,s.westEar,s.phase===5,s.x<794?1:-1);
  reflection(c,[976,370],s.eastMask,s.eastEar,s.phase===5,s.x<917?1:-1);
}
export function rest(c,x,y,heard){
  sheet(c,x,y,heard);
  stroke(c,[[x-9,y+2],[x+8,y-2]],"#5e4b37",4);
  stroke(c,[[x-9,y+1],[x+8,y-3]],heard?"#d2b28c":"#997e5c",1.4);
  brass(c,x+13,y-2);
}
