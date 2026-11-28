import { rawToWorldY,worldToRawY } from "../../../scenery/plates/registration.js";
import { kitchenPaper,subtractRangeLight } from "./pigment.js";

const originals=new WeakSet(),dark=new WeakMap();
const room=56;
export function registerHearth(plate) {
  originals.add(plate);
  return plate;
}

function printInset(ctx,paper) {
  const sx=ctx.canvas.width/960,sy=ctx.canvas.height/540;
  const x0=Math.floor(paper.left*sx),x1=Math.ceil(paper.right*sx);
  // This bay's tread is level across the entire aperture. Use each row's
  // original ordinate; below the tread registration has a different slope.
  const y0=Math.floor(rawToWorldY(room,paper.left,paper.top)*sy);
  const y1=Math.min(ctx.canvas.height,Math.ceil(rawToWorldY(room,paper.left,paper.bottom)*sy));
  const patch=ctx.getImageData(x0,y0,x1-x0,y1-y0);
  for(let row=0;row<patch.height;row++){
    const y=worldToRawY(room,paper.left,(y0+row+.5)/sy);
    for(let col=0;col<patch.width;col++){
      const x=(x0+col+.5)/sx,index=4*(row*patch.width+col);
      subtractRangeLight(patch.data,index,x,y,paper);
    }
  }
  ctx.putImageData(patch,x0,y0);
}

export function withColdHearth(plate,extinguished) {
  if(!extinguished || !originals.has(plate))return plate;
  const ready=dark.get(plate);
  if(ready)return ready;
  const sheet=document.createElement("canvas");
  sheet.width=plate.width;sheet.height=plate.height;
  const ctx=sheet.getContext("2d",{alpha:false,willReadFrequently:true});
  ctx.drawImage(plate,0,0);
  for(const area of kitchenPaper)printInset(ctx,area);
  dark.set(plate,sheet);
  return sheet;
}
