import { absoluteX, grade, onGround, reachableSole } from "./ground.js";
import { carryFeet } from "./carrier.js";
import { takeLip } from "./climbing.js";
import { turnBoots } from "./turn.js";

const smooth = n => n * n * (3 - 2 * n);
const grounded = mode => mode < 3 || mode === 8;

function reset(motion, travel, facing, lip) {
  motion.feet = [
    { at: travel + (lip ? 8 : 6) * facing },
    { at: travel + (lip ? 4 : -6) * facing },
  ];
  motion.swing = null;
  motion.pivot = null;
  motion.direction = facing;
}

function relativeStep(state, travel, motion) {
  const dx = travel - (motion.travel ?? travel);
  const elapsed = state.dt ?? 0;
  const speed = Math.abs(dx) / Math.max(.001, elapsed);
  const blend = 1 - Math.exp(-20 * elapsed);
  motion.moving += (Math.min(1, speed / 23) - motion.moving) * blend;
  motion.origin ??= travel;
  motion.distance = (travel - motion.origin) * (state.facing ?? 1);
  motion.travel = travel;
  return dx;
}

function collectTrailingBoot(motion, state, travel, stride) {
  const reach = Math.max(13, stride * .56);
  const i = motion.feet.findIndex(foot => Math.abs(foot.at - travel) > reach);
  if (i < 0) return;
  const to = travel + (i ? -6 : 6) * state.facing;
  motion.swing = {i, from: motion.feet[i].at, to, t: 0, dir: 0, stride};
}

function begin(motion, state, travel, dx, stride) {
  if (Math.abs(dx) < .001) {
    collectTrailingBoot(motion, state, travel, stride);
    return;
  }
  const dir = Math.sign(dx);
  const i = (motion.feet[0].at - motion.feet[1].at) * dir < 0 ? 0 : 1;
  const from = motion.feet[i].at;
  if ((travel - from) * dir < stride * .22) return;
  const x = absoluteX(state);
  const to = travel + reachableSole(state, x + dir * stride * .48) - x;
  motion.swing = {i, from, to, t: 0, dir, stride};
}

function advance(motion, state, dx) {
  const swing = motion.swing;
  if (!swing) return;
  const foot = motion.feet[swing.i];
  if (dx * swing.dir < -.025) {
    swing.to = foot.at;
    swing.t = 1;
  } else {
    const fraction = Math.max(Math.abs(dx) / (swing.stride * .43), (state.dt ?? 0) / .27);
    swing.t = Math.min(1, swing.t + fraction);
  }
  foot.at = swing.from + (swing.to - swing.from) * smooth(swing.t);
  const arc = Math.sin(Math.PI * swing.t);
  foot.lift = arc * (state.locomotion?.mode === 2 ? 12 : 7);
  foot.roll = .56 * swing.dir * arc * Math.cos(Math.PI * swing.t);
  if (swing.t >= 1) {
    foot.lift = 0;
    foot.roll = 0;
    motion.swing = null;
  }
}

function strideLength(state, x, mode) {
  const burden = state.action?.contacted ? state.action.load : 0;
  return (mode === 2 ? 50 : 37) * (1 - .18 * burden) / Math.hypot(1, grade(state, x));
}

export function advanceGait(motion, state) {
  const mode = state.locomotion?.mode ?? 0;
  const x = absoluteX(state);
  const travel = state.locomotion?.walked ?? x;
  const dx = relativeStep(state, travel, motion);
  carryFeet(motion, state, x, travel);
  const lip = takeLip(motion, state, mode);
  const face = state.facing ?? 1;
  if (!grounded(mode)) {motion.feet = null; motion.swing = null; return;}
  if (!motion.feet || Math.abs(dx) > 48) reset(motion, travel, face, lip);
  turnBoots(motion, face, state.dt ?? 0);
  if (!motion.swing) begin(motion, state, travel, dx, strideLength(state, x, mode));
  advance(motion, state, dx);
}

export function walkingFoot(state, motion, far) {
  const foot = motion.feet?.[Number(far)];
  const face = state.facing ?? 1;
  if (!foot) return onGround(state, (far ? -6 : 6) * face);
  const pose = onGround(state, foot.at - motion.travel, foot.lift ?? 0, (foot.roll ?? 0) * face);
  pose.profile = (foot.heading ?? face) * face;
  return pose;
}
