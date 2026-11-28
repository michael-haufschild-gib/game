import { oval,stroke } from "../../../cast/company/drawing.js";
import { wick } from "../../../engine/wicks.js";

export const promptWick=ctx=>wick(ctx,.2,14,132,.76,1);

// The pivot is the crown of the folding wire handle. The glass, wick and
// shielding shutter swing as a single load underneath the bearer’s fingers.
export function promptLantern(ctx,x,y,angle=0,hooded=false) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.strokeStyle="#2c2420";ctx.lineWidth=1.9;
  ctx.beginPath();ctx.ellipse(0,5.2,4.2,5,0,Math.PI,Math.PI*2);ctx.stroke();
  stroke(ctx,[[-4.2,5],[-4.6,9],[4.4,9],[4.2,5]],"#8f7d62",1);
  roundedBody(ctx,hooded);
  if(!hooded)promptWick(ctx);
  ctx.restore();
}
function roundedBody(ctx,hooded) {
  const body=ctx.createLinearGradient(-6,0,6,0);
  body.addColorStop(0,"#43352b");body.addColorStop(.33,"#ad9261");body.addColorStop(.7,"#675340");body.addColorStop(1,"#372b26");
  oval(ctx,0,8.3,5.8,2.2,body);
  ctx.fillStyle=body;ctx.beginPath();
  ctx.moveTo(-4.8,8.3);ctx.lineTo(-5.8,19.3);ctx.quadraticCurveTo(0,22.2,5.7,19.3);
  ctx.lineTo(4.6,8.3);ctx.fill();
  if(!hooded) {
    const glass=ctx.createRadialGradient(0,14.5,.3,0,14.5,6);
    glass.addColorStop(0,"#fff4ba");glass.addColorStop(.34,"#efb969");
    glass.addColorStop(.74,"#9d6434");glass.addColorStop(1,"#4d382d");
    ctx.fillStyle=glass;ctx.fillRect(-3.6,10.0,7.2,8.2);
    stroke(ctx,[[-3.8,18.1],[3.5,10.3]],"#70503b",.75);
  }
  stroke(ctx,[[-5.5,19.5],[-1,20.4],[5.7,19.4]],"#c6a478",1);
  oval(ctx,0,20.7,5.7,1.25,"#47392c");
}
