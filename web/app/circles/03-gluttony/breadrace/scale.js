import { bar,line } from "../../../scenery/kit/contact-surfaces.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";

// The reading face has a turned lip. Its outer end stays visible when the
// flour label hangs over the inner end of the same cut.
export const brassFace=[[594,297],[598.2,297],[598.2,315.6],[615.2,315.6],
  [615.2,335],[612,335],[612,326],[598.2,326],[598.2,335],[594,335]];
export const bakerCut=[[594,320.6],[615,320.6]];
export const crossArm=y=>[[559,y],[576,y+1],[588.6,y]];
export const tongue=y=>[[588.6,y],[612.7,y],[609.5,y+2]];
export const balanceGrip=()=>({x:613.6,y:333.6,rigged:false});
export const balanceHeel=room=>299+36*(room.shadowX??0);
export function ironDistance(room,x,y){
  const q=[x,y],heel=balanceHeel(room);
  return Math.min(polygonDistance(x,y,brassFace),bar(q,...bakerCut,1.75),
    line(q,crossArm(heel),1.5),line(q,tongue(heel),1.35));
}
