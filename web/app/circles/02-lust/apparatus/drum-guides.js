import { oval,stroke } from "../../../scenery/kit/material.js";
import { inGlass,paperX } from "./drum-landmarks.js";

// The same two fittings are pressed into the mouths and the paper guides.
// Both impressions keep their characteristic shapes when reflected.
const returnGuide={name:"RETURN",colour:"#984533",ink:"#f0d7aa",y:315};
const deskGuide={name:"DESK",colour:"#e7d4ae",ink:"#583f34",y:338};
const guides=[returnGuide,deskGuide],guideX=715;

function badge(c,x,y,guide){
  c.save();c.translate(x,y);
  stroke(c,[[-6,0],[6,0]],"#49392f",12);
  stroke(c,[[-6,0],[6,0]],guide.colour,9);
  if(guide===returnGuide){
    c.beginPath();c.ellipse(-1,0,4.6,2.6,0,.22*Math.PI,1.91*Math.PI);
    c.strokeStyle=guide.ink;c.lineWidth=1.5;c.stroke();
    stroke(c,[[0,1],[4,.7],[6,-.8]],guide.ink,1.4);
  }else{
    stroke(c,[[-6,-2],[-2,-3],[6,0],[-2,3],[-6,2],[-6,-2]],guide.ink,1.3);
    stroke(c,[[-2,0],[5,0]],guide.ink,1.5);
  }
  c.restore();
}
export function hornStamp(c,horn,upper){
  const x=horn.x-14,y=horn.y+20;
  stroke(c,[[horn.x-7,horn.y+8],[x,y-3]],"#ad9674",1.6);
  badge(c,x,y,upper?returnGuide:deskGuide);
}
export function fixedGuides(c){
  for(const g of guides)badge(c,guideX,g.y,g);
}
function nameplate(c,x,y,guide){
  c.save();c.translate(x,y);
  c.fillStyle="#48382d";c.fillRect(0,-7,52,14);
  stroke(c,[[1,-6],[49,-6]],"#ae9270",.9);
  c.fillStyle="#f0dfbd";c.font="bold 10.5px Georgia, serif";
  c.textAlign="center";c.textBaseline="middle";c.fillText(guide.name,26,.6);
  c.restore();
}
export function guideNames(c,reflected){
  for(const g of guides){
    const [x,y]=reflected?inGlass(guideX,g.y):[guideX,g.y];
    const cheek=reflected?740:732;
    stroke(c,[[x+11,y],[cheek+3,y]],"#9e8569",1.5);
    nameplate(c,cheek,y,g);
  }
}
export function ratchet(c,phase){
  const y=347.7,left=paperX(0),right=paperX(1),at=paperX(phase);
  stroke(c,[[left-3,y],[right+3,y]],"#655240",1.35);
  for(let x=left+9;x<right;x+=13){
    stroke(c,[[x-3,y],[x+2,y-2.6],[x+2,y]],"#705640",.95);
  }
  stroke(c,[[left-1,y-4],[left-1,y+1]],"#70553e",2.1);
  stroke(c,[[right+3,y-3],[right+3,y+1]],"#8f6950",2.1);
  stroke(c,[[at,343],[at,345.1],[at+5,346.8],[at+5,y]],"#77513a",2.25);
  oval(c,at,344.8,1.6,1.6,"#e2b879");
}
