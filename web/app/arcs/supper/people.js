import { drawPuppet } from "../../cast/company/puppet.js";
import { workPose } from "./pose.js";

export function workers(ctx,r){
  if(!r.hearing?.ownsAda)drawPuppet(ctx,"ada",workPose(r,0));
  drawPuppet(ctx,"carter",workPose(r,1));
}
