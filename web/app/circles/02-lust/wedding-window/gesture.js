import { localWind } from "../../../effects/airborne/sources.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";

// The lead and the sill are registered to the mauve wedding plate.
export const windowX=715,windowY=rawToWorldY(11,windowX,236),lead=-12;
const unit=t=>Math.min(1,Math.max(0,t));
function between(a,b,t){
  const u=unit((t-a)/(b-a));
  return u*u*(3-2*u);
}

export function windowGesture(room,car){
  const rise=unit((406-car.y)/105);
  const reach=room.complete?0:between(.06,.62,rise);
  const wipe=room.complete?0:between(.54,.95,rise);
  const pinch=[4.6-15.35*reach,-10.7-2.2*reach-6.7*wipe];
  const palm=[-5.3-5.3*reach,-1.4-13.4*reach-8.1*wipe];
  return {pinch,palm,press:between(.86,1,reach),rise:room.complete?0:rise,
    recognised:Boolean(room.complete),air:localWind(room,11*960+windowX)};
}
