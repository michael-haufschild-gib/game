// Bodies, airborne impacts and working water feed the same local canal.
import { RiverMotion } from "../../scenery/upstage/river-motion.js";
import { LocalBasins } from "../../effects/water/motion.js";
import { ROOM } from "./trail.js";
import { Discharges } from "../input/discharge.js";
import { Immersions } from "./immersion.js";
import { wetStage } from "../../scenery/plates/places.js";
import { Swimmers } from "./swimmers.js";

class WaterCues {
  constructor(wasm) {
    this.wasm = wasm;
    this.clock = 0;
    this.basins=new LocalBasins(wasm);
    this.circuits=new Discharges();
    this.river=new RiverMotion(wasm);
    this.loads=new Immersions();
    this.swimmers = new Swimmers();
    this.surfaceY = 465;
  }
  waterX(x) {
    return this.wasm.surface_follow ? x : ((x % ROOM) + ROOM) % ROOM;
  }
  heightAt(x,level) {
    return level-this.wasm.surface_height(this.waterX(x));
  }
  sample(j,scene,dt) {
    this.basins.update(j,scene,dt);
    this.circuits.sample(j,scene);
    this.circuits.drain(j,scene,dt);
    this.loads.sample(j,scene,dt);
  }
  tick(dt) {
    this.surfaceY = 465 - 2 * this.wasm.meter(1);
    this.clock += dt;
    this.circuits.land(this);
    this.wasm.surface_tick(dt);
  }
  touch(x, y, strength, pool) {
    if (!Number.isFinite(pool) && !wetStage(Math.floor(x / ROOM))) return false;
    const level = pool ?? this.surfaceY;
    const where = this.waterX(x);
    if (y < level - this.wasm.surface_height(where) - 3) return false;
    if (this.wasm.surface_disturb_at) {
      this.wasm.surface_disturb_at(where, Math.max(0, Math.min(150, (y - level) * 2)), strength);
    } else this.wasm.surface_disturb(where, strength);
    this.wasm.woodland_wake?.(x,strength);
    this.wasm.hearing_wake?.(x,strength);
    return true;
  }
  wake(j) {
    this.swimmers.wake(j,this,false);
    this.swimmers.wake(j,this,true);
  }
  profile() {
    const wasm = this.wasm;
    if (this.view?.buffer !== wasm.memory.buffer) {
      this.view = new Float32Array(wasm.memory.buffer, wasm.surface_profile(), wasm.surface_count());
    }
    return this.view;
  }
  field() {
    const wasm = this.wasm;
    if (!wasm.surface_field || !wasm.surface_rows) return undefined;
    if (this.fieldView?.buffer !== wasm.memory.buffer) {
      this.fieldView = new Float32Array(wasm.memory.buffer, wasm.surface_field(), wasm.surface_rows() * wasm.surface_count());
    }
    return this.fieldView;
  }
}
export function waterCues(wasm) {
  return new WaterCues(wasm);
}
