import { oval,stroke } from "../../../cast/company/drawing.js";
import { linear,rivet } from "../../../scenery/kit/material.js";

function metal(c,points,width){
  stroke(c,points,"#322a24",width+1.4);
  stroke(c,points,"#81705c",width);
  stroke(c,points.map(([x,y])=>[x-.4,y-.45]),"#ad9370",.7);
}
function archedMouth(c,x,y,w,h){
  c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+8);c.quadraticCurveTo(x+w*.21,y-3,x+w*.50,y);
  c.quadraticCurveTo(x+w*.85,y-2,x+w,y+7);c.lineTo(x+w,y+h);c.closePath();
  c.fillStyle=linear(c,[x,y],[x+w,y+h],[[0,"#211f20"],[.58,"#362e29"],[1,"#4b4034"]]);c.fill();
  c.strokeStyle="#907b61";c.lineWidth=2.2;c.stroke();
}
export function wallFittings(c){
  archedMouth(c,574,198,58,41);
  for(const x of [581,592,606,619])stroke(c,[[x,206],[x,236]],"#645a4b",1.65);
  for(const x of [568,638])metal(c,[[x,153],[x-.7,243]],2.6);
  for(const y of [197,239]){rivet(c,568,y,2.3);rivet(c,638,y,2.3);}
  archedMouth(c,679,301,54,75);
  metal(c,[[680,378],[731,378],[738,381]],3.5);
  for(const y of [313,357])rivet(c,732,y,2.2);
}
export function stands(c){
  // The ash bed is separate from the lighter, removable iron tongue.
  for(const x of [401,485]){
    metal(c,[[x,390],[x+(x<440?-5:5),417],[x+(x<440?-10:10),421]],4.4);
  }
  metal(c,[[404,367],[485,367]],2.1);
  // These two parts meet at the edge of the folio instead of floating on a wall.
  metal(c,[[636,319],[650,404],[636,422]],5.4);
  metal(c,[[650,403],[659,417],[668,421]],4.2);
  metal(c,[[586,316],[590,321],[646,322],[651,318]],3.7);
  metal(c,[[640,321],[644,328],[652,329]],2.8);
  rivet(c,652,329,3.6);
  metal(c,[[642,347],[659,303],[655,284]],2.7);
  metal(c,[[533,409],[575,411],[575,420]],2.4);
  for(const x of [539,567])rivet(c,x,411,1.75);
}
export function smokeDrawer(c,tongue){
  const {x,y}=tongue;
  const a=Math.max(0,(x-404)/82);
  c.fillStyle="#3b312b";c.fillRect(400,369,88,3);
  stroke(c,[[402,372.2],[x-6,372.2]],"#987659",2);
  if(a>.08)stroke(c,[[x-5,y-1.7],[x+2,y-1.7]],"#211f1d",2.3);
}
export function louverClevis(c,vent){
  metal(c,[[vent.x,vent.y-43],[vent.x,vent.y]],2.8);
  rivet(c,vent.x,vent.y-43,2.4);rivet(c,vent.x,vent.y,2.65);
}
export function retainingPin(c,tack){
  oval(c,tack.x-.5,tack.y-11,2.25,1.9,"#6d5744");
  oval(c,tack.x-.8,tack.y-11.65,1.1,.85,"#b89c75");
}
