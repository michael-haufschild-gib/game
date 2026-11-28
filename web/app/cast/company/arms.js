import { crawlStroke, joint } from "./gait.js";
import { climbingHand,mantleHand } from "./gait/climbing.js";
import { swimHand } from "./gait/swimming.js";
import { workingHand } from "./gait/working-hands.js";
import { bone } from "./mara-parts.js";
import { readingHand } from "../costume/shoes/sole.js";
import { dipWrist } from "./bank.js";
import { rolledWrist } from "../costume/wardrobe/art.js";
import { dressHand } from "../costume/wardrobe/acting.js";
import { witnessHand } from "../memory/performance.js";

function freeArm(state, body, motion, far) {
  const offset = far ? -2.7 : 1.5;
  const [sx, sy] = body.shoulder;
  if (body.mode === 8) {
    const stride = crawlStroke(motion.distance, !far);
    return [sx + 6 + stride.offset, -2.4 - stride.lift];
  }
  if (body.mode === 5 || body.mode === 6)return climbingHand(state,body,far);
  const swing = Math.sin(motion.distance / body.stride * 2 * Math.PI) * (far ? -1 : 1);
  if (body.mode === 7)return swimHand(state,body,far);
  if (body.mode === 3 || body.mode === 4) return [sx + offset + (far ? -16 : 21), sy + 10];
  const guard = body.mode === 2 ? 13 : 0;
  return [sx + offset + 8 + swing * motion.moving * 17 + guard, sy + 29 - guard - 4 * swing * motion.moving];
}

function windGrip(state,body,far){
  const brace=state.locomotion?.brace??0;
  if(brace<=.15 || body.mode>2)return null;
  return [body.shoulder[0]+11-5*Number(far),body.shoulder[1]+15-7*brace];
}
function supportingHand(state,body,motion,far){
  const idle=windGrip(state,body,far)??freeArm(state,body,motion,far);
  return far && body.mode<3?mantleHand(state,body,idle,motion):idle;
}
function wristTarget(state,body,motion,far) {
  const free=supportingHand(state,body,motion,far);
  const light=body.lamp?.inHand && !far ? body.lamp.point : null;
  let wrist = light ?? dipWrist(state,far,free) ?? workingHand(state,body,far) ?? witnessHand(body,far,free);
  if (motion.sitting > 0) {
    wrist[0] += (16+Number(far)*3-wrist[0])*motion.sitting;
    wrist[1] += (-28-wrist[1])*motion.sitting;
  }
  if(!far && state.readingSole)wrist=readingHand(wrist,state.readingSole);
  return wrist;
}
export function armPins(state,body,motion,far,role) {
  const shoulder = [body.shoulder[0] + (far ? -2.5 : 1), body.shoulder[1] + 1];
  let wrist=wristTarget(state,body,motion,far);
  if(role==="silvio")wrist=dressHand(state,body,wrist,far);
  const elbow = joint(shoulder, wrist, 19.5, 18.5, -1);
  return {shoulder,elbow,wrist};
}
export function paintArm(ctx, image, state, body, motion, far) {
  const {shoulder,elbow,wrist}=armPins(state,body,motion,far,image.role);
  bone(ctx, image, "upper", shoulder, elbow);
  const rolled=far?state.wardrobe?.rolled:state.wardrobe?.rolledOther;
  if(!(image.role==="silvio" && rolled && rolledWrist(ctx,elbow,wrist,far)))
    bone(ctx, image, "hand", elbow, wrist);
}
