import { oval,path,placement,rivet,stroke } from "../../../scenery/kit/material.js";
import { rope } from "../../../scenery/kit/workshop.js";
import { propPicture } from "../../../scenery/plates/prop-picture.js";
import { panEar } from "./geometry.js";

const belly=new Path2D("M-28 13Q-26 25-7 27Q16 30 28 13Q4 17-28 13Z");
const lip=new Path2D("M-29 13Q-18 20 9 18Q24 17 29 13L30 29H-30Z");
const chest=new Path2D("M-22-12L-15-17H16L23-11L24 9L17 14H-17L-22 10Z");
const drawer=new Path2D("M-2 1L1-3L28-4L31 1L28 5L0 6Z");
const leaf=new Path2D("M0 1L3-2L24-3L27 0L24 2L3 4Z");

function brass(c){
  const img=propPicture("bronze-pan");
  if(img)c.drawImage(img,-29,9,58,19);
  else {
    path(c,belly,"#8a6840","#c6a571");
    oval(c,0,13,28,3.4,"#4c3927");
    stroke(c,[[-26,14],[-12,16],[5,16.4],[26,13.5]],"#ccac77",1);
  }
}
function ear(c,p){
  const hand=panEar(p),x=hand.x-p.x,y=hand.y-p.y,side=Math.sign(x);
  stroke(c,[[side*23,14],[side*28,13]],"#af8a50",2.6);
  c.beginPath();c.ellipse(x,y,3.6,3.1,-side*.25,0,Math.PI*2);
  c.strokeStyle="#332819";c.lineWidth=3;c.stroke();
  c.strokeStyle="#cdac70";c.lineWidth=1.35;c.stroke();
}
export function panBack(c,p){
  placement(c,p,()=>{
    rope(c,[[0,-51],[-25,13]],1.3);rope(c,[[0,-51],[25,13]],1.2);
    brass(c);ear(c,p);
  });
}
export function panFront(c,p){
  placement(c,p,()=>{c.save();c.clip(lip);brass(c);c.restore();ear(c,p);});
}

function falseBottom(c,box,thumb){
  const x=thumb.x,y=thumb.y;
  c.save();c.translate(x,y);
  path(c,drawer,"#61503b","#bd9c65");path(c,leaf,"#c5ad81","#8b7153");
  for(const dx of [4,9,17])stroke(c,[[dx,-.6],[dx+.8,1.1]],"#584c40",.8);
  stroke(c,[[0,4.3],[2,4],[24,3]],"#443225",1.2);
  stroke(c,[[0,1.4],[-1,3],[0,4.5]],"#d0b07d",1.3);c.restore();
  const runner=box.x-39;
  stroke(c,[[box.x,box.y-51],[runner,y-2],[runner+2,y+2],[x,y+2]],"#544434",1.3);
  rivet(c,runner,y-.8,2.1);
}
export function patronsBox(c,box,thumb){
  if(box.state===2)falseBottom(c,box,thumb);
  placement(c,box,()=>{
    const img=propPicture("patrons-box");
    if(img)c.drawImage(img,-22,-17,47,31);
    else {path(c,chest,"#584636","#b39b69");stroke(c,[[-21,-6],[18,-7]],"#baa079",1.4);}
    stroke(c,[[-21,6],[-17,7],[-13,7]],"#382719",1.1);
  });
}
