import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createJourney } from "../web/app/game/journey/journey.js";
import { machineSave } from "../web/app/game/journey/checkpoint.js";

const compiled = await WebAssembly.compile(await readFile(new URL("../web/game.wasm", import.meta.url)));
const native = async () => (await WebAssembly.instantiate(compiled)).exports;
const quiet = () => {};
// The native machines advance in fixed 1/120 s steps (TICK in src/core/station.rs).
const TICK = 1 / 120;

// A saved room also carries the unfinished part of its fixed step, so it
// resumes on the same tick. The witnessed machine record must be unchanged.
function savedRoom(journey, scene) {
  const { phase, ...record } = journey.save().locations.find((s) => s.scene === scene);
  assert.ok(phase >= 0 && phase < TICK, "room " + scene + " saved an impossible step phase " + phase);
  return record;
}

function bellRecords(wasm) {
  wasm.reset(0);
  const partial = { scene: 0, machine: machineSave(wasm) };
  wasm.grab(0);
  wasm.drag_to(wasm.prop(1, 1), wasm.prop(1, 2));
  wasm.release();
  for (let i = 0; i < 280; i++) wasm.step(1 / 60);
  wasm.inspect(3);
  assert.equal(wasm.meter(3), 1);
  return { partial, complete: { scene: 0, machine: machineSave(wasm) } };
}

test("a duplicate partial cannot erase a witnessed register while leaving the crossing open", async () => {
  const { partial, complete } = bellRecords(await native());
  for (const locations of [[complete, partial], [partial, complete]]) {
    const wasm = await native();
    const journey = createJourney(wasm, { version: 2, started: true, actorWorldX: 725, locations }, quiet);
    assert.equal(journey.frontier(), 1);
    journey.rooms.select(0);
    assert.equal(wasm.meter(3), 1);
    assert.equal(wasm.prop(0, 6), 0);
    assert.deepEqual(savedRoom(journey, 0), complete);
  }
});

test("a broken actor coordinate or a bad neighbouring record preserves every intact room", async () => {
  const { complete } = bellRecords(await native());
  const save = {
    version: 2, started: true, actorWorldX: null, cameraX: 51000,
    locations: [complete, { scene: 1, machine: [0, 0, 0] }, { scene: 6200, machine: [] }],
  };
  const journey = createJourney(await native(), save, quiet);
  assert.equal(journey.started, true);
  assert.equal(journey.frontier(), 1);
  assert.equal(journey.scene, 1);
  assert.ok(Math.abs(journey.trail.camera - journey.trail.x) <= 480);
  assert.equal(journey.save().locations[0].scene, 0);
  assert.deepEqual(savedRoom(journey, 0), complete);
});

test("a malformed legacy cutoff cannot unlock the square from an untouched first room", async () => {
  const { partial } = bellRecords(await native());
  const save = { version: 2, started: true, actorWorldX: 60300, legacyBefore: 500, locations: [partial] };
  const journey = createJourney(await native(), save, quiet);
  assert.equal(journey.frontier(), 0);
  assert.equal(journey.scene, 0);
  assert.equal(journey.drama.cutover, 0);
  assert.ok(journey.guide.x <= journey.trail.gate);
});

test("unfinished exchanges bound both walkers and room selection before the first rendered frame", async () => {
  const { complete } = bellRecords(await native());
  for (const cutover of [0, 65535, -2]) {
    const saved = { version: 2, started: true, actorWorldX: 1333, feetY: 395,
      drama: { version: 1, cutover, scenes: [] }, guide: { version: 1, worldX: 1500 }, locations: [complete] };
    const journey = createJourney(await native(), saved, quiet);
    assert.equal(journey.scene, 0);
    assert.equal(journey.rooms.active, 0);
    assert.equal(journey.drama.edge(journey.findings), 0);
    assert.equal(journey.trail.x, journey.trail.storyGate);
    assert.ok(journey.guide.x <= journey.trail.storyGate);
    assert.equal(journey.save().actorWorldX, journey.trail.storyGate);
  }
});

test("reloading a held rung keeps the same feet, facing and physical route up the ladder", async () => {
  const wasm = await native();
  const { partial } = bellRecords(wasm);
  const old = createJourney(wasm, { version: 2, started: true, actorWorldX: 730, locations: [partial] }, quiet);
  old.walk(780, 373);
  for (let i = 0; i < 120 && !(wasm.actor_get(4) === 6 && old.trail.feet < 410); i++) old.tick(1 / 60);
  old.trail.stop();
  old.tick(1 / 60);
  assert.equal(old.trail.locomotion().mode, 5);
  const saved = old.save();
  const loaded = createJourney(await native(), saved, quiet);
  for (let i = 0; i < 80; i++) loaded.tick(1 / 60);
  assert.equal(loaded.trail.locomotion().mode, 5);
  assert.equal(loaded.trail.feet, old.trail.feet);
  assert.equal(loaded.trail.facing, old.trail.facing);
  assert.equal(loaded.trail.locomotion().anchorX, old.trail.locomotion().anchorX);
  loaded.walk(780, 373);
  for (let i = 0; i < 140; i++) loaded.tick(1 / 60);
  assert.equal(loaded.trail.feet, 373);
  const dry = createJourney(await native(), { ...saved, actorWorldX: 425, feetY: 423 }, quiet);
  assert.equal(dry.trail.locomotion().mode, 0);
  delete saved.posture;
  const legacy = createJourney(await native(), saved, quiet);
  assert.equal(legacy.trail.locomotion().mode, 5);
  assert.equal(legacy.trail.feet, old.trail.feet);
});

test("damaged height floats return to the floor under the saved position, including JS values outside wasm range", async () => {
  const { partial } = bellRecords(await native());
  for (const feetY of [1e200, 160, -340]) {
    const record = { version: 2, started: true, actorWorldX: 644, feetY, locations: [partial] };
    const restored = createJourney(await native(), record, quiet);
    assert.equal(restored.trail.feet, 423);
    assert.equal(restored.trail.x, 644);
    assert.equal(restored.trail.locomotion().mode, 0);
  }
});

test("every prior-format station reopens on its own footing with the guide on the correct side of his departure", async () => {
  const source = await native();
  for (let scene = 0; scene < source.scene_count(); scene++) {
    source.reset(scene);
    const saved = { version: 1, started: true, actorX: 250, scene, machine: machineSave(source) };
    const first = createJourney(await native(), saved, quiet);
    const converted = first.save();
    delete converted.guide;
    const second = createJourney(await native(), converted, quiet);
    assert.equal(second.scene, scene);
    assert.equal(second.trail.x, first.trail.x);
    assert.equal(second.frontier(), scene);
    assert.equal(second.trail.feet, first.trail.feet);
    assert.equal(second.guide.x, first.guide.x);
    if (scene >= 42 && scene < 49) assert.equal(Math.floor(second.guide.x / 960), 41);
    if (scene === 63) assert.equal(Math.floor(second.guide.x / 960), 62);
  }
});
