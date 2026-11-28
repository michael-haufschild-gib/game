import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createJourney } from "./journey.js";
import { crossWitnessFerry, ferryDirection } from "./ferry-rehearsal.mjs";
import { handhold } from "./handholds.js";

const binary = new URL("../game.wasm", import.meta.url);
const compiled = WebAssembly.compile(await readFile(binary));

let route = null;
export function throughRoute(rehearsal) {
  route = rehearsal;
}
export async function freshJourney(saved,notify=()=>{},width) {
  const { exports: wasm } = await WebAssembly.instantiate(await compiled);
  return createJourney(wasm, saved, notify,width);
}
export function physicalWalk(play,x){
  const direction=ferryDirection(play,x);
  if(direction)crossWitnessFerry(new Gestures(play,28),direction,dest=>walkTo(play,dest));
  walkTo(play,x);
}
function walkTo(play, x) {
  play.walk(x, 423);
  const frames = Math.ceil(Math.abs(play.trail.x - x) + 1400);
  for (let i = 0; i < frames && Math.abs(play.trail.x - x) > 3; i++) play.tick(1 / 60);
  assert.ok(Math.abs(play.trail.x - x) <= 3,
    "Mara could not traverse the stage to " + x + " from " + play.trail.x + " with the crossing at " + play.trail.gate);
}
export async function enter(scene) {
  if (route) return route.enter(scene);
  return enterFresh(scene);
}
export async function enterFresh(scene) {
  const { exports: wasm } = await WebAssembly.instantiate(await compiled);
  assert.ok(scene < wasm.scene_count(), "Build must expose the tested scene through its public route");
  wasm.visit(scene);
  const machine = Array.from({ length: wasm.save_len() }, (_, i) => wasm.save(i));
  const play = createJourney(wasm, { version: 1, started: true, scene, machine, actorX: 250 }, () => {});
  return new Gestures(play, scene);
}

export class Gestures {
  constructor(play, scene) {
    this.play = play;
    this.scene = scene;
    this.origin = scene * 960;
  }
  item(i) {
    return this.play.snapshot().props[i];
  }
  tap(x, y) {
    this.play.down(this.origin + x, y, 5);
    this.play.up(this.origin + x, y);
  }
  wait(seconds) {
    for (let i = 0; i < seconds * 60; i++) this.play.tick(1 / 60);
  }
  grip(id) {
    const grip = handhold(this.scene, this.item(id));
    this.tap(grip.x, grip.y);
    const acquired = this.play.snapshot().action;
    assert.equal(acquired?.propId, id, "The painted handle must select the correct physical item in scene " + this.scene);
    return acquired;
  }
  settle(id) {
    const p = this.play;
    let sawContact = false;
    for (let i = 0; i < 2400; i++) {
      const a = p.input.action;
      if (!a) return sawContact;
      if (a.held) sawContact = true;
      p.tick(1 / 60);
    }
    const { action, actorX, floorY } = p.snapshot();
    assert.fail(JSON.stringify({ room: this.scene, id, actorX, floorY, action, item: this.item(id) }));
  }
  move(id, x, y) {
    this.grip(id);
    this.tap(x, y);
    assert.ok(this.settle(id), "Mara never took load " + id + " in scene " + this.scene);
  }
  dock(id, target) {
    const { x, y } = this.item(target);
    this.move(id, x, y);
  }
  inspect(id) {
    this.grip(id);
    this.settle(id);
  }
  proof(id) {
    assert.equal(this.play.snapshot().complete, false);
    assert.ok(this.item(id).interactive, "The evidence remained out of reach in scene " + this.scene);
    this.inspect(id);
    assert.ok(this.play.snapshot().complete, "Touching the evidence must open the crossing");
  }
}
