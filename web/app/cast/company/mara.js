import { oval } from "./drawing.js";
import { bone, cutout } from "./mara-parts.js";
import { raisedShoe } from "../costume/shoes/sole.js";
import { paintArm } from "./arms.js";
import { performer } from "../../engine/performers.js";
import { promptLantern } from "../../scenery/practicals/prompt/lantern.js";
import { silvioProfile } from "./silvio-profile.js";
import { travellingPinch } from "../../circles/03-gluttony/breadrace/pocket.js";
import { pocketProof } from "../../circles/08-fraud/backcourt/pocket.js";
import { grade,absoluteX } from "./gait/ground.js";
import { actorLights } from "../../lighting/relighting/lights.js";
import { actorPose } from "./actor-pose.js";
import { headMount } from "../../effects/breath/face.js";
import { hem,hinges,soleProfile } from "../costume/wet-costume/seams.js";
export { actorPose } from "./actor-pose.js";

function leg(ctx, image, body, foot, far) {
  const {hip,knee,ankle}=hinges(body,foot,far);
  bone(ctx, image, "thigh", hip, knee);
  bone(ctx, image, "shin", knee, ankle);
  ctx.save();
  ctx.translate(...ankle);
  ctx.rotate(foot.pitch);
  ctx.scale(soleProfile(foot),1);
  cutout(ctx, image, "shoe", [0,0], 0, 0.05);
  ctx.restore();
}

function clothing(ctx, image, body, motion, state) {
  const hip = body.hip;
  const shoulder = body.shoulder;
  const tail=hem(body,motion);
  cutout(ctx,image,"tail",tail.at,tail.angle,tail.scale);
  bone(ctx, image, "coat", hip, body.chest??shoulder);
  const {neck,angle}=headMount(state,body);
  if(image.role==="silvio" && state.wardrobe)silvioProfile(ctx,image,state,body,neck,angle);
  else cutout(ctx,image,"head",neck,angle,.058);
  if(image.role==="mara" && state.pocketProof)pocketProof(ctx,hip);
  cutout(ctx, image, "purse", [hip[0] - 2, hip[1] - 5], tail.flutter * 0.5, 0.034);
  if(image.role==="mara")travellingPinch(ctx,state,body);
}

export function drawActor(ctx,state,motion,image,body=actorPose(state,motion)) {
  const moisture=state.wetCostumes?.[image.role];
  const paper=moisture?{...image,moisture}:image;
  const paint=surface=>paintActor(surface,state,motion,paper,body);
  performer(ctx,state.actorX,state.floorY,1,paint,actorLights(state,body));
  if(body.lamp) {
    const {point,angle,hooded}=body.lamp;
    ctx.save();ctx.translate(state.actorX,state.floorY);ctx.scale(state.facing,1);
    promptLantern(ctx,...point,angle,hooded);ctx.restore();
  }
}
function shadow(ctx,state,body) {
  if(body.mode>2&&body.mode!==8)return;
  ctx.save();
  ctx.rotate(Math.atan(grade(state,absoluteX(state))*state.facing));
  oval(ctx, 0, 0, 19, 1.6, "rgba(13,8,10,0.52)");
  ctx.restore();
}
function paintActor(ctx,state,motion,image,body) {
  ctx.save();
  ctx.translate(state.actorX, state.floorY);
  ctx.scale(state.facing ?? 1, 1);
  shadow(ctx,state,body);
  const farPaper=image.moisture?{...image,far:true}:image;
  const displaysWrist=image.role==="silvio" && state.wardrobe?.confessing;
  if(!displaysWrist)paintArm(ctx,farPaper,state,body,motion,true);
  leg(ctx,farPaper,body,body.feet[1],true);
  leg(ctx, image, body, raisedShoe(body.feet[0],state.readingSole),false);
  clothing(ctx, image, body, motion, state);
  paintArm(ctx, image, state, body, motion, false);
  if(displaysWrist)paintArm(ctx,farPaper,state,body,motion,true);
  ctx.restore();
}
