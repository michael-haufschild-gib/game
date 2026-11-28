import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createJourney } from "../journey/journey.js";
import { crossWitnessFerry, ferryDirection } from "./ferry-rehearsal.mjs";
import { handhold } from "../input/handholds.js";

const binary = new URL("../../../game.wasm", import.meta.url);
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

// Fittings by kind, as the player finds them: the first one shown in the room.
export function shown(g, kind) {
  return g.play.snapshot().props.find((p) => p.kind === kind && p.visible);
}
export function fitting(g, kind) {
  const p = shown(g, kind);
  assert.ok(p, "Missing visible fitting " + kind + " in scene " + g.scene);
  return p;
}
export const id = (g, kind) => fitting(g, kind).id;
// A part that may be hidden, for asking where it is or whether it still shows.
export function anyId(g, kind) {
  const p = g.play.snapshot().props.find((o) => o.kind === kind);
  assert.ok(p, "No fitting " + kind + " in scene " + g.scene);
  return p.id;
}
// Walk Mara to a room-local x, then work that room's fittings by kind.
export function by(play, scene, x) {
  physicalWalk(play, scene * 960 + x);
  return new Gestures(play, scene);
}
export const dock = (g, kind, to) => g.dock(id(g, kind), id(g, to));
export const take = (g, kind) => g.inspect(id(g, kind));
export const move = (g, kind, x, y) => g.move(id(g, kind), x, y);
