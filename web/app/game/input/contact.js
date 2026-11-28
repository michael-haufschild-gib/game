import { occupyHands } from "./occupied-hands.js";
import { handhold } from "./handholds.js";
import { bound, ROOM } from "../journey/trail.js";

const PUSH = new Set([4,15,21,26,29,36,41,200,201,202,212,224,229,1801]);
const PULL = new Set([
  2,11,19,20,27,40,42,54,208,217,220,221,222,225,230,328,842,1100,
  1201,1203,1215,1216,1218,1308,1316,1406,1413,1503,1600,1601,1605,
  1810,1812,1813,1901,1906,2101,2107,2108,2109,2200,2201,2204,2303,2306,2407,2502,4003,4103,
]);
const TURN = new Set([24,33,37,45,46,211,216,227,512,514,525,536,808,809,2105]);
export { leverage } from "./workload.js";

export function handling(prop) {
  if (!prop.interactive || prop.handle === 3) return "inspect";
  if (prop.handle === 1) return "carry";
  if (PUSH.has(prop.kind)) return "push";
  if (PULL.has(prop.kind)) return "pull";
  if (TURN.has(prop.kind)) return "turn";
  if (prop.handle === 2) return "push";
  return "carry";
}

export function toolFor(load, y, floor) {
  if (y >= floor - 91 && y <= floor - 4) return "hand";
  return load > 0.7 ? "tackle" : "hook";
}

export function approach(value, target, by) {
  return value + Math.sign(target - value) * Math.min(Math.abs(target - value), by);
}

export function contactPose(action, stage, prop) {
  const actor = stage.trail.x;
  const floor = stage.floorY;
  const contact = action.room * ROOM + prop.x;
  const guiding = action.phase === "approach";
  const handle = handhold(action.room, prop);
  const at = action.room * ROOM + handle.x;
  const emptyHand=guiding || handle.rigged || (action.room===11 && prop.id===3);
  const tool = emptyHand ? "hand" : toolFor(action.load, handle.y, floor);
  const handX = bound(at, actor - 35, actor + 35);
  const directY = bound(handle.y, floor - 91, floor - 4);
  const haul = floor - 63 + 7 * Math.sin(action.work * 8);
  const handY = tool === "tackle" ? haul : directY;
  const amount = reachAmount(action);
  const idleX = actor + action.facing * 14;
  return occupyHands(action,stage,{
    room: action.room,
    contacted: action.held,
    rigged: handle.rigged,
    gripWorldX: at,
    gripY: handle.y,
    effortTime: action.work,
    propId: action.id,
    phase: action.phase,
    mode: action.mode,
    tool,
    targetWorldX: action.room * ROOM + action.aim.x,
    targetY: action.aim.y,
    handWorldX: idleX + (handX - idleX) * amount,
    handY: floor - 48 + (handY - floor + 48) * amount,
    contactWorldX: contact,
    contactY: prop.y,
    pivotWorldX: contact,
    pivotY: Math.min(prop.y - 30, floor - 178),
    load: action.load,
    progress: action.progress,
    facing: action.facing,
  });
}

function reachAmount(action) {
  if (action.phase === "approach") return 0;
  const t = action.progress;
  const blend = t * t * (3 - 2 * t);
  if (action.phase === "reach") return blend;
  return action.phase === "withdraw" ? 1 - blend : 1;
}
