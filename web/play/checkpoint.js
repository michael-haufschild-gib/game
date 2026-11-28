import { ROOM } from "./trail.js";

export function machineSave(wasm) {
  return Array.from({ length: wasm.save_len() }, (_, id) => wasm.save(id));
}

function begin(wasm,scene,width,phase) {
  if(phase!==undefined && (!Number.isFinite(phase) || phase<0))return false;
  if(wasm.load_begin_at)return wasm.load_begin_at(scene,width,phase??0);
  if(phase!==undefined && phase!==0)return false;
  return wasm.load_begin_width?.(scene,width) ?? wasm.load_begin(scene);
}

function decode(wasm, scene, fields, phase) {
  if (!Array.isArray(fields) || !fields.every(Number.isFinite)) return false;
  if (!begin(wasm,scene,fields.length,phase)) return false;
  for (const [i, value] of fields.entries()) if (!wasm.load_value(i, value)) return false;
  return Boolean(wasm.load_commit());
}

function finishRecord(rooms, item, findings) {
  const {scene,machine,phase}=item;
  if (!Number.isInteger(scene) || scene < 0 || scene >= rooms.count) return false;
  // A witnessed finding is permanent. A duplicate older, partial record
  // cannot put its unlocked crossing and its physical apparatus out of sync.
  if (findings.has(scene)) return true;
  if (!decode(rooms.wasm, scene, machine, phase)) return false;
  rooms.visit(scene);
  if (rooms.wasm.meter(3)) findings.add(scene);
  return true;
}

function legacy(rooms, data, findings) {
  if (!finishRecord(rooms, data, findings)) return null;
  // A v1 save retained only the current machine. Its scene index proves passage
  // through earlier crossings, but contains no earlier physical positions.
  for (let scene = 0; scene < data.scene; scene += 1) findings.add(scene);
  const x = Number.isFinite(data.actorX) ? Math.min(959, Math.max(0, data.actorX)) : 253;
  return { started: true, position: data.scene * ROOM + x, camera: null, legacyBefore: data.scene };
}

function recoverLegacy(rooms, before, findings) {
  if (!Number.isInteger(before) || before <= 0 || before >= rooms.count) return 0;
  if (![...rooms.known].some((scene) => scene >= before)) return 0;
  for (let i = 0; i < before; i += 1) findings.add(i);
  return before;
}

function spawnPosition(rooms, findings) {
  let frontier = 0;
  while (findings.has(frontier) && frontier < rooms.count - 1) frontier++;
  return frontier * ROOM + 253;
}

function current(rooms, data, findings) {
  if (!Array.isArray(data.locations)) return null;
  for (const item of data.locations) {
    if (item) finishRecord(rooms, item, findings);
  }
  const legacyBefore = recoverLegacy(rooms, data.legacyBefore, findings);
  const located = Number.isFinite(data.actorWorldX);
  return {
    started: true,
    position: located ? data.actorWorldX : spawnPosition(rooms, findings),
    feet: located && Number.isFinite(data.feetY) ? data.feetY : null,
    camera: located && Number.isFinite(data.cameraX) ? data.cameraX : null,
    legacyBefore,
  };
}

export function restoreJourney(rooms, data, findings) {
  const initial = { started: false, position: 253, camera: 480, legacyBefore: 0 };
  if (data?.started !== true) return initial;
  if (data.version === 1) return legacy(rooms, data, findings) ?? initial;
  if (data.version === 2) return current(rooms, data, findings) ?? initial;
  return initial;
}
