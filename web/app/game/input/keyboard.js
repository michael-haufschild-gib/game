import { reachableGrip } from "./handholds.js";
import { describe, propAt, propName, propsOf } from "../journey/machine.js";

const ACTIONS = new Set(["Enter", " ", "Space"]);
const TABS = new Map([["Tab", 1], ["Shift+Tab", -1]]);
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function focusNext(io, delta, wrap) {
  const items = propsOf(io.wasm).filter((p) => p.visible);
  if (io.selected === -1) items.push(...io.stage.drama.stage(io.stage, io.room).marks);
  const current = items.findIndex((p) => p.id === io.focus);
  const index = current < 0 && delta < 0 ? items.length - 1 : current + delta;
  if (!wrap && (index < 0 || index >= items.length)) {
    io.focus = -1;
    io.stage.drama.hold();
    return false;
  }
  if (!items.length) return false;
  const p = items[(index + items.length) % items.length];
  io.focus = p.id;
  io.stage.drama.hold(io.room,p.role);
  if (p.label) io.stage.line(p.label + ".");
  else if (io.selected !== -1 && io.selected !== p.id) io.stage.line("Place at " + propName(p,io.room) + ".");
  else io.stage.line(describe(p,io.room));
  return true;
}

function arrow(io, key) {
  const [dx, dy] = ARROWS[key];
  if (io.selected === -1) {
    if (dy !== 0) return focusNext(io, dy, true);
    io.stage.walk(io.stage.walkTarget + dx * 43);
  } else {
    io.nudge(dx * 9, dy * 9);
  }
  return true;
}

function use(io) {
  const j = io.stage;
  const mark = j.drama.stage(j, io.room).marks.find((cue) => cue.id === io.focus);
  if (mark && io.selected === -1) {
    j.drama.begin(j, { scene: io.room, mark });
    return true;
  }
  if (io.selected === -1 && io.focus < 0 && j.advance()) return true;
  if (io.focus < 0) return focusNext(io, 1, true);
  const p = propAt(io.wasm, io.focus);
  if (io.selected !== -1) {
    const at = io.focus === io.selected ? io.action.aim : p;
    io.point(at.x, at.y, true);
  } else if(reachableGrip(j.trail,io.room,p))io.begin(p.id);
  else j.atThreshold(j.trail.gate+1);
  return true;
}

function dismiss(io) {
  io.stage.drama.hold();
  if (io.stage.drama.exchange) {
    io.stage.drama.cancel(io.stage);
    return true;
  }
  if (io.selected === -1 && !io.pointer) return false;
  io.cancel();
  return true;
}

export function keyInput(io, key) {
  const useKey = ACTIONS.has(key);
  if (!io.stage.started) return useKey && io.stage.start();
  if (key === "Escape") return dismiss(io);
  if (io.pointer) return false;
  if (key.startsWith("Shift+Arrow") && io.selected === -1) return io.stage.panKey(key);
  if (TABS.has(key)) return focusNext(io, TABS.get(key), false);
  if (Object.hasOwn(ARROWS, key)) return arrow(io, key);
  return useKey && use(io);
}
