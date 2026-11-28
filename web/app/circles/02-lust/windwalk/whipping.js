import { stroke } from "../../../cast/company/drawing.js";

// Bice sewed both ends of the shutter rope with the same bit of red sailcloth.
// The loose corner lifts sideways in the native draft and drops with the reef.
export function redWhipping(ctx,x,y,load,clock){
  const pull=Math.min(1,Math.sqrt(Math.max(0,load)));
  const snap=Math.sin(clock*5.3+x*.11)*1.3*pull;
  stroke(ctx,[[x-2.1,y-2.3],[x+2,y-1],[x-2,y+.2],[x+1.8,y+1.3]],"#bd735d",1.65);
  ctx.beginPath();ctx.moveTo(x-1,y);
  ctx.quadraticCurveTo(x-4-4*pull,y+2+snap,x-3-9*pull,y+9-8*pull+snap);
  ctx.lineTo(x-5-5*pull,y+5-3*pull);ctx.closePath();ctx.fillStyle="#b76048";ctx.fill();
  stroke(ctx,[[x-.5,y],[x-3-6*pull,y+5-4*pull+snap]],"#dc926d",.8);
}
