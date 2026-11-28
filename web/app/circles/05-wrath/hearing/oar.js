import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { shape } from "../../02-lust/promptwalk/hardware.js";
import { timber } from "../../../scenery/kit/workshop.js";
function rower(c,answer){
  const elbow=[-5,-20-answer*5],wrist=[-11+answer*4,-22-answer*11];
  shape(c,"M-5 -25 Q-2 -29 4 -25 L6 -18 8 -5 -8 -4 -5 -17Z","#66635a","#918877");
  oval(c,0,-31,4.3,5.4,"#b69a7d");
  shape(c,"M-6 -34 Q-3 -40 1 -37 L5 -35 4 -31 1 -33 -4 -32Z","#9b7364","#b29780");
  limb(c,[-2,-24],elbow,2.7,2,"#736960");limb(c,elbow,wrist,2,1.3,"#857968");
  c.save();c.translate(...wrist);c.rotate(-.98+answer*.91);
  stroke(c,[[0,6],[0,-23]],"#a28565",1.5);
  shape(c,"M-1 -20 -4 -26 -3 -35 2 -37 4 -31 2 -21Z","#b79d76","#d2bc96");c.restore();
}
// A supply row passes behind the culvert. Only the mother's white cord and
// raised blade can be seen above its wall from the child's end of the seat.
export function mother(c,s,ink){
  const x=974,y=333;
  shape(c,"M950 335 951 297 Q973 273 995 298 L996 336Z","#333b35","#776b55",ink);
  const recognised=s.phase===5?1:Math.min(s.westEar,s.eastEar)*.62;
  performer(c,x,y,.70,ctx=>{
    ctx.save();ctx.translate(x,y);
    rower(ctx,recognised);ctx.restore();
  });
  timber(c,[947,y],[998,y],4.7,ink);
  for(const at of [951,994])stroke(c,[[at,y-2],[at,y-35]],"#8b7964",2);
}
