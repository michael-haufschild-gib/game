import { machineSave } from "./checkpoint.js";
import { propsOf, readMachine } from "./machine.js";
import { ROOM } from "./trail.js";

export class Rooms {
  constructor(wasm) {
    this.wasm = wasm;
    this.count = wasm.scene_count();
    this.known = new Set();
    this.active = -1;
    this.select(0);
  }

  select(scene) {
    if (scene === this.active) return;
    if (!this.wasm.visit(scene)) throw new RangeError("Theatre has no station " + scene);
    this.active = scene;
  }

  visit(scene) {
    this.select(scene);
    this.known.add(scene);
  }

  restorePastPress(legacyBefore) {
    if(legacyBefore<=61 || this.known.has(61) || !this.wasm.keeper_previous_passage)return;
    this.visit(61);
    this.wasm.keeper_previous_passage();
  }

  retainedMeter(scene, field) {
    if (!this.known.has(scene)) return 0;
    const previous = this.active;
    this.select(scene);
    const value = this.wasm.meter(field);
    this.select(previous);
    return value;
  }

  snapshots(ids, io, frontier) {
    const restore = this.active;
    const list = ids.map((scene) => {
      this.select(scene);
      const same = scene === io.room;
      const heldId = same ? io.held : -1;
      return {
        ...readMachine(this.wasm,scene),
        scene,
        circle: Math.floor(scene / 7),
        isEpilogue: scene === 63,
        origin: scene * ROOM,
        props: propsOf(this.wasm),
        held: heldId !== -1,
        heldId,
        focusId: same ? io.focus : -1,
        reachable: scene <= frontier,
      };
    });
    this.select(restore);
    return list;
  }

  records() {
    const restore = this.active;
    const entries = Array.from(this.known).sort((a, b) => a - b).map((scene) => {
      this.select(scene);
      return { scene, machine: machineSave(this.wasm), phase: this.wasm.save_phase?.() };
    });
    this.select(restore);
    return entries;
  }
}
