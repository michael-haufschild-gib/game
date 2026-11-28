import { fittedPrint } from "../../../scenery/kit/salvaged.js";
import { oval,stroke } from "../../../scenery/kit/material.js";

export function glassPipe(c,shape,volume){
  fittedPrint(c,"sill-pipe",shape,[495,398,125,14]);
  c.save();c.translate(558,405);
  c.beginPath();c.ellipse(0,0,9.6,2.3,-.055,0,Math.PI*2);
  c.fillStyle="#6d4b3e";c.fill();c.strokeStyle="#ae9475";c.lineWidth=1.1;c.stroke();c.clip();
  // Sediment crosses the small bull's-eye with volume admitted to the
  // receiving chamber. A closed cock leaves the grains exactly where they are.
  const run=volume*174;
  for(const [i,rest] of [-9,-2,4,11].entries()){
    const x=((rest+run+100)%20+20)%20-10,y=(i%3)*.8-.6;
    stroke(c,[[x-.9,y],[x+1.4,y-.19]],i%2?"#d6ad87":"#422c26",.72);
  }
  c.restore();
}
export function redStream(c,state){
  const q=state.flow;
  if(q<.006)return;
  stroke(c,[[366,346],[392,349],[419,356],[469,361]],"#bd9272",.55+q*1.65);
  const level=state.sillWater.levels[0],drop=level-361;
  if(drop<=1)return;
  const distance=Math.sqrt(drop)*(.51+.31*q);
  c.beginPath();c.moveTo(469,361);c.quadraticCurveTo(469+distance*.5,361,469+distance,level);
  c.strokeStyle="rgba(202,164,129,.86)";c.lineWidth=.70+1.65*q;c.stroke();
  oval(c,469+distance,level,.75+2.3*q,.65,"#e0bd92");
}
