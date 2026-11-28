import { bodyPose,footFor } from "./gait.js";
import { readSole } from "../shoes/sole.js";
import { leanToRest,peering } from "../peepshow/acting.js";
import { carryRig } from "../prompt/pendulum.js";
import { followGrip } from "./gait/work.js";
import { witnessPose } from "../maras-memory/performance.js";
import { folioPeering } from "../waterfolio/acting.js";
import { shareTread } from "../guide-spacing/pose.js";
import { breatheCostume } from "../breath/score.js";
import { shelterLamp } from "../chapel-air/shelter.js";

function bearWeight(body) {
  // Bend the uphill knee so both downhill limb segments keep their length.
  let y=body.hip[1];
  for(const [i,foot] of body.feet.entries()){
    const dx=foot.x-body.hip[0]-(i?-2.3:1.3);
    y=Math.max(y,foot.y-Math.sqrt(Math.max(1,49*49-dx*dx)));
  }
  body.shoulder[1]+=y-body.hip[1];body.hip[1]=y;
}
export function actorPose(state,motion) {
  const body=bodyPose(state,motion);
  body.feet=[footFor(state,motion,false),footFor(state,motion,true)];
  if(body.mode<3)bearWeight(body);
  followGrip(state,body);
  shareTread(body,state);
  body.peering=Math.max(peering(state),state.witnessMara?folioPeering(state):0);
  leanToRest(body,body.peering);
  readSole(body,state.readingSole);
  if(state.witnessMara)witnessPose(state,motion,body);
  breatheCostume(state,body,motion);
  if(state.carriesLight)body.lamp=carryRig(state,body,motion);
  shelterLamp(state,body,motion);
  return body;
}
