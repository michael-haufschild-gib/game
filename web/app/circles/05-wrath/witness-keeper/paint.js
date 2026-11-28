import { oval,stroke } from "../../../cast/company/drawing.js";
import { publicHem } from "../witness-lantern/paper.js";

function thumb(c,hand,over){
  const {x,y}=hand;
  stroke(c,[[x+2.5,y-1.7],[x+.8,y-1],[x-.6,y+.2]],"#6b5044",2.6);
  stroke(c,[[x+2.1,y-1.8],[x+.6,y-1.1],[x-.5,y]],"#b58c72",1.6);
  if(over)oval(c,x-.4,y-.35,.72,.43,"#d7b299");
}
export function showWitnessPrint(c,room){
  const s=room.drama.witnessPrint;
  if(!s)return;
  c.save();c.translate(s.x,s.y);c.rotate(s.angle);c.scale(s.sx,s.sy);
  publicHem(c,{x:0,y:0},room.deposition);c.restore();
  thumb(c,s.far,false);thumb(c,s.near,true);
}
