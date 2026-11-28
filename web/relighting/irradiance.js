import { beamAt } from "../lamplight/projection.js";

// Projected irradiance gradient relative to the flat painted card. Coordinates
// are stage units. Finite light depth and radial falloff match light.wgsl.
export function irradiance(x,y,lights){
  let right=0,down=0,front=0,power=0;
  for(const {lamp,shape} of lights){
    const [lx,ly,radius,strength]=lamp;
    if(strength<=0 || radius<=0)continue;
    const dx=lx-x,dy=ly-y,rr=dx*dx+dy*dy;
    const flux=strength*beamAt(x,y,lamp,shape)/(1+3*rr/(radius*radius));
    const gain=flux/Math.sqrt(rr+103*103);
    right+=dx*gain;down+=dy*gain;front+=103*gain;power+=flux;
  }
  const exposure=1/(.48+.26*power+1.25*front);
  return [right*exposure,down*exposure,front*exposure];
}
