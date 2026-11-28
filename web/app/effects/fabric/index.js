import { paintFabric } from "./paint.js";
import { carrier, distanceToCut } from "./bodies.js";
import { bodyPose } from "../../cast/company/gait.js";

function hanging(wasm, scene) {
  const read = (field) => wasm.drapery_meta(scene, field);
  return {
    scene, kind: read(0), cols: read(1), rows: read(2), x: read(3), y: read(4),
    width: read(5), length: read(6), address: wasm.drapery_points(scene), points: null,
    solids: new Map(),
  };
}

function track(patch, prop, held) {
  const body = carrier(prop);
  const at = patch.solids.get(prop.id) ?? {...body, moved:false};
  at.dx = body.x-at.x; at.dy = body.y-at.y;
  at.tx = body.ax-at.ax; at.ty = body.ay-at.ay;
  at.moved ||= held || Math.hypot(at.dx,at.dy,at.tx,at.ty)>0.05;
  Object.assign(at,body);
  patch.solids.set(prop.id, at);
  if (!prop.visible) return null;
  if (!at.spans && !at.moved && prop.handle !== 1 && prop.handle !== 2) return null;
  const reach = patch.length * 0.92 + at.r;
  const distance = distanceToCut(at,patch);
  if (distance > reach) return null;
  at.rank = distance - (held ? reach * 2 : 0);
  return at;
}

function pressProps(wasm, room, patch) {
  const nearby = [];
  for (const prop of room.props ?? []) {
    const contact = track(patch, prop, room.heldId === prop.id || prop.state === 1);
    if (contact) nearby.push(contact);
  }
  nearby.sort((a, b) => a.rank - b.rank);
  for (const solid of nearby.slice(0, 3)) {
    wasm.drapery_contact(room.scene, solid.x, solid.y, solid.r, solid.dx, solid.dy);
    if (solid.spans) wasm.drapery_span(room.scene,solid.ax,solid.ay,solid.tx,solid.ty);
  }
}

function advance(wasm, room, patch, seconds, quiet) {
  pressProps(wasm,room,patch);
  const guide = room.companion || room.drama?.pinnedGuide;
  const flags = Number(room.showMara === true) | (guide ? 2 : 0) | (quiet ? 4 : 0);
  if (room.showMara && room.action?.mode==="dip" && room.action.kneel>0) bankContact(wasm,room);
  wasm.drapery_step(room.scene, seconds, flags);
}

function bankContact(wasm,room) {
  const body=bodyPose(room,{distance:0,moving:0,sitting:0});
  const headAngle=body.lean*.4+.16;
  const head=[body.shoulder[0]+2.9+18*Math.sin(headAngle),body.shoulder[1]-3.6-18*Math.cos(headAngle)];
  const facing=room.action.facing;
  wasm.drapery_bend?.(room.scene,(body.hip[0]+head[0])*facing*.5,(body.hip[1]+head[1])*.5,
    (head[0]-body.hip[0])*facing*.5,(head[1]-body.hip[1])*.5);
}

function bind(patch, buffer) {
  if (patch.points?.buffer !== buffer) {
    patch.points = new Float32Array(buffer, patch.address, patch.cols * patch.rows * 2);
  }
  return patch;
}

export function createFabric(wasm) {
  wasm.drapery_reset();
  const house = new Map();
  // Reserve the bounded meshes before frames expose live water and actor views into Wasm.
  for (let scene = 0; scene < wasm.scene_count(); scene++) {
    house.set(scene, hanging(wasm, scene));
  }
  return {
    update(state, seconds, reducedMotion) {
      if (!state.started) return;
      const rooms = state.locations ?? [state];
      for (const room of rooms) {
        advance(wasm, room, house.get(room.scene), seconds, reducedMotion);
      }
      for (const room of rooms) {
        room.fabric = bind(house.get(room.scene), wasm.memory.buffer);
        if (room.scene === state.scene) state.fabric = room.fabric;
      }
    },
    draw(ctx, room) {
      if (room.started && room.fabric) paintFabric(ctx, room.fabric);
    },
  };
}
