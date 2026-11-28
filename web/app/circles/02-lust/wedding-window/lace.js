import { cut } from "../../../cast/shades/paper.js";
import { lead } from "./gesture.js";

const left=1386,top=818,width=128,height=145,pinch=1454;
const bands=[0,.22,.45,.72,1];

export function cuffLace(ctx,art,g){
  const [x,y]=g.pinch;
  // Gravity opens the loose fold. Once the knuckles reach the glass the
  // same corner spreads along it. Only the hanging part takes the local air.
  const scale=.054+.021*g.press,drop=9.3-2.8*g.press;
  const billow=g.air*.19*(1-g.press)+4.8*g.press;
  const ribs=bands.map(t=>[x+billow*t*t,y+drop*t]);
  for(let i=1;i<bands.length;i++){
    const [a,b]=[bands[i-1],bands[i]],[lo,hi]=[ribs[i-1],ribs[i]];
    const dy=hi[1]-lo[1];
    ctx.save();ctx.translate(...lo);ctx.transform(1,0,(hi[0]-lo[0])/dy,1,0,0);
    cut(ctx,art,1536,[left,top+a*height,width,(b-a)*height],
      [(left-pinch)*scale,0,width*scale,dy+.05]);ctx.restore();
  }
}

export function breathedGlass(ctx,g){
  // A little breath on the inside of the leaded pane. A pressed corner
  // clears the strip under the fingers and pushes a bead up its wet edge.
  const toe=g.pinch[1]+3,heel=-8.8;
  ctx.save();ctx.beginPath();ctx.rect(lead-17,-44,17,45);
  if(g.press>0)ctx.roundRect(lead-5*g.press-.25,toe,6*g.press+.5,Math.max(.7,heel-toe),1);
  ctx.clip("evenodd");
  const fog=ctx.createRadialGradient(lead-1.2,-15,0,lead-1.2,-15,12);
  fog.addColorStop(0,"rgba(191,178,171,.31)");fog.addColorStop(1,"rgba(180,173,176,0)");
  ctx.fillStyle=fog;ctx.fillRect(lead-17,-29,17,28);ctx.restore();
  if(g.press<=0)return;
  ctx.save();ctx.globalAlpha*=g.press*.64;ctx.strokeStyle="#d0baa3";ctx.lineWidth=.67;
  ctx.beginPath();ctx.moveTo(lead-4.4*g.press,toe+1.5);
  ctx.quadraticCurveTo(lead-2.4,toe-.6,lead-.2,toe);ctx.stroke();ctx.restore();
}
