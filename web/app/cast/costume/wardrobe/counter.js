import { oval,stroke } from "../../company/drawing.js";

export function tombLid(ctx,room) {
  if(room.scene!==37)return;
  ctx.save();ctx.translate(84,374);
  stroke(ctx,[[-23,47],[-19,1]],"#4b392e",5.5);
  stroke(ctx,[[20,46],[16,2]],"#4b392e",4.6);
  stroke(ctx,[[-20,32],[18,5]],"#715845",2.2);
  stroke(ctx,[[-31,0],[-18,-.7],[11,-1],[28,.4]],"#655849",5.8);
  stroke(ctx,[[-30,-2],[-6,-2.8],[28,-1.3]],"#c3a883",1.2);
  if(room.drama?.performed) {
    ctx.translate(16,-3);
    ctx.beginPath();ctx.moveTo(-11,-2);ctx.quadraticCurveTo(-7,-5,0,-2);
    ctx.quadraticCurveTo(4,-6,11,-4);ctx.lineTo(12,-1);
    ctx.quadraticCurveTo(6,-2,0,0);ctx.quadraticCurveTo(-4,-2,-11,0);
    ctx.closePath();ctx.fillStyle="#c3a780";ctx.fill();ctx.strokeStyle="#6e5040";ctx.lineWidth=.8;ctx.stroke();
    oval(ctx,6,-2.8,1.4,1,"#514c36");
  }
  ctx.restore();
}
