import { railAxis } from "../journey/tracks.js";
import { doorAxis } from "../../circles/08-fraud/twodoors/words.js";
import { bound, ROOM } from "../journey/trail.js";

const HORIZONTAL = new Set([
  4,15,26,29,36,200,201,202,212,224,229,1011,1101,1200,1202,1203,1208,
  1215,1216,1218,1308,1400,1402,1406,1414,1503,1505,1605,1801,1810,1813,
  1900,1901,1905,1906,2000,2105,2109,2200,2201,2202,2203,2300,2305,2306,2407,2502,2712,3005,4001,4003,4102,4103,
]);
const VERTICAL = new Set([20,21,27,208,217,220,221,222,225,230,842,1100,1201,1316,1413,1600,1601,1812,2101,2107,2108,2204,2406]);

// These stage fittings run on visible rails. Their actual end stops come from
// the Rust prop projection after an attempted stroke.
export function allowedAim(action, x, y) {
  const trail = action.io.stage.trail;
  const origin = action.room * ROOM;
  const foot = trail.reachable(origin + x - action.facing * 22);
  const reachable = foot - origin + action.facing * 22;
  const track = doorAxis(action.kind) ?? railAxis(action.room, action.id);
  return {
    x: VERTICAL.has(action.kind) || track === "y" ? action.start.x : bound(reachable, 8, ROOM - 8),
    y: HORIZONTAL.has(action.kind) || track === "x" ? action.start.y : bound(y, 80, 535),
  };
}

export function followEndStop(action, before, after) {
  if (action.mode === "turn") return;
  for (const axis of ["x", "y"]) {
    const wanted = action.drive[axis] - before[axis];
    if (Math.abs(wanted) < 2 || Math.abs(after[axis] - before[axis]) > 0.05) continue;
    action.drive[axis] = after[axis];
    action.aim[axis] = after[axis];
  }
}
