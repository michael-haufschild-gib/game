import { bankFoot, dipAmount, leanOver } from "./bank.js";
import { climbBody,climbFoot,uncoil } from "./gait/climbing.js";
import { conform,absoluteX } from "./gait/ground.js";
import { walkingFoot } from "./gait/walking.js";
import { counterweight } from "./gait/work.js";
import { swimFoot,swimBody } from "./gait/swimming.js";
const TAU = 2 * Math.PI;
const saturate = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);

export function joint(a, b, upper, lower, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const span = Math.max(0.001, Math.hypot(dx, dy));
  const reach = Math.min(upper + lower - 0.001, Math.max(Math.abs(upper - lower) + 0.001, span));
  const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
  const across = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
  return [a[0] + (along * dx + across * dy) / span, a[1] + (along * dy - across * dx) / span];
}

function airborne(far, velocity) {
  const side = far ? -1 : 1;
  const descent = saturate((velocity + 50) / 250);
  return { x: side * (12 - descent * 4), y: -10 - (1 - descent) * (far ? 15 : 5), pitch: 0.25 - 0.46 * descent };
}

export function crawlStroke(distance, far) {
  const phase = ((distance / 47 + Number(far) * .5) % 1 + 1) % 1;
  const contact = phase < .61;
  const swing = (phase - .61) / .39;
  const offset = contact ? 14.335 - 47 * phase : -14.335 + 28.67 * ease(swing);
  return { offset, lift: contact ? 0 : 5.1 * Math.sin(Math.PI * swing) };
}

function steps(mode,state,motion,far) {
  if (mode === 5 || mode === 6) return climbFoot(state,far);
  if (mode === 8) {
    const stride = crawlStroke(motion.distance, far);
    return { x: -35 + stride.offset, y: -4 - stride.lift, pitch: .48,
      knee: [-10 + stride.offset, -3 - stride.lift] };
  }
  if (mode === 7) return swimFoot(state,far);
  if (mode >= 3) return airborne(far, state.locomotion?.vy ?? 0);
  return walkingFoot(state,motion,far);
}

export function footFor(state,motion,far) {
  const mode=state.locomotion?.mode ?? 0;
  const foot=steps(mode,state,motion,far);
  const dip=dipAmount(state);
  if(mode<3 && (dip>0||motion.sitting>0)) {
    foot.x=(foot.contactX-absoluteX(state))*state.facing;
    foot.y=-4.1-foot.lift;
    foot.pitch=0;
  }
  if (motion.sitting > 0) foot.x+=(19+Number(far)*4-foot.x)*motion.sitting;
  bankFoot(foot,dip,far);
  if(dip>0 || mode===8 || motion.sitting>0)conform(state,foot);
  return foot;
}

function effort(state) {
  const action = state.action;
  if (!action || action.phase === "approach") return [0, 0];
  return [action.load ?? 0.35, saturate((action.handY - state.floorY + 58) / 50)];
}

function spine(state,motion,mode,bob) {
  if(mode===5||mode===6)return climbBody(state);
  if(mode===7)return swimBody(state);
  if(mode===8)return {hip:[-11,-13.5+.7*bob],lean:1.4};
  const [reach,low]=effort(state);
  const hip=[-1-3.5*reach,-48+bob*(mode===2?3.4:1.9)+25*low];
  const pose={hip,lean:.055+motion.moving*(mode===2?.23:.09)+low*.93};
  if(mode<3)counterweight(state,pose);
  if(motion.rising>0)uncoil(pose,motion);
  return pose;
}
const windLean=s=>(s.locomotion?.brace??0)*(s.facing??1)*.28;
export function bodyPose(state, motion) {
  const mode=state.locomotion?.mode??0;
  const stride=mode===2?82:66;
  const bob=Math.cos(motion.distance/stride*TAU*2)*motion.moving;
  const pose=spine(state,motion,mode,bob),hip=pose.hip;
  let lean=pose.lean;
  if (motion.sitting > 0) {
    const seat=state.drama?.boardSeat?-34:-26;
    hip[1]+=(seat-hip[1])*motion.sitting;
    lean+=(.24-lean)*motion.sitting;
  }
  lean+=windLean(state);
  lean=leanOver(state,hip,lean);
  const shoulder = [hip[0] + 31 * Math.sin(lean), hip[1] - 31 * Math.cos(lean)];
  return { hip, shoulder, lean, mode, stride };
}
