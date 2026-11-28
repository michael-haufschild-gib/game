import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createFabric } from "./index.js";
import { freshJourney } from "../../game/testing/gestures-fixture.mjs";

const compiled = WebAssembly.compile(await readFile(new URL("../../../game.wasm",import.meta.url)));

test("a pan, a return and a saved-game reload keep each piece on its own stage tack", async () => {
  const play = await freshJourney();
  const fabric = createFabric(play.wasm);
  play.start();
  const frame = () => {
    const state = play.snapshot(960);
    fabric.update(state,1/30,true);
    return state.locations;
  };
  const first = frame().find((r) => r.scene === 0);
  const tack = Array.from(first.fabric.points.slice(2,4));
  play.trail.pan(2770);
  const remote = frame();
  assert.ok(remote.every((r) => r.scene !== 0));
  assert.ok(remote.every((r) => r.fabric.x + r.origin > 960));
  play.trail.pan(510);
  const returned = frame().find((r) => r.scene === 0);
  assert.deepEqual(Array.from(returned.fabric.points.slice(2,4)),tack);
  const resumed = await freshJourney(play.save());
  const restored = createFabric(resumed.wasm);
  const state = resumed.snapshot(960);
  restored.update(state,1/30,true);
  assert.deepEqual(Array.from(state.fabric.points.slice(2,4)),tack);
  assert.equal(resumed.trail.camera,play.trail.camera);
});

test("a parked rail load continues holding the rope after reload and releases it when withdrawn", async () => {
  const wasm = (await WebAssembly.instantiate(await compiled)).exports;
  let fabric = createFabric(wasm);
  const scene = 2;
  const state = {scene, started:true, props:[], heldId:-1};
  fabric.update(state,1/60,true);
  const { points } = state.fabric;
  const x = points.at(-2), y = points.at(-1);
  const load = {id:0,kind:9,x:x-30,y,visible:true,handle:2,state:0};
  state.props = [load];
  fabric.update(state,1/60,true);
  load.x = x-3;
  fabric.update(state,1/60,true);
  assert.ok(Math.abs(points.at(-2)-x)>12,"the backing wheel did not displace the hemp");
  const parked = Array.from(points);
  fabric = createFabric(wasm);
  fabric.update(state,1/60,true);
  assert.deepEqual(Array.from(state.fabric.points),parked);
  wasm.memory.grow(1);
  load.x -= 50;
  fabric.update(state,1/60,true);
  assert.ok(Math.abs(state.fabric.points.at(-2)-x)<0.01);
  assert.equal(state.fabric.points.buffer,wasm.memory.buffer);
});
