import assert from "node:assert/strict";
import { enter } from "../../web/play/gestures-fixture.mjs";
import { by } from "../../web/paytube/rehearsal.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { sampleFrames,timeCallbacks } from "./frame-time.mjs";
import { retainDevice } from "./recovery.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";

export async function followRainFrames(page){
  await timeCallbacks(page);
  await retainDevice(page);
  await tracePaint(page);
}
export async function rainPerformance(page){
  const g=await enter(14);
  g.move(0,517,256);g.move(1,452,304);g.wait(2);
  g.move(2,g.play.snapshot().shadowX,403);g.wait(2);
  by(g.play,14,495);
  await mount(page,{...g.play.save(),browsing:true},14,481);
  await onStage(page,"the-caller-and-his-neighbour");
  await onStage(page,"the-painted-supper");
  await onStage(page,"the-two-rain-gutters");
  const gpu=await sampleFrames(page);
  await page.evaluate(()=>globalThis.loseTheatreDevice());
  await page.waitForFunction(()=>globalThis.document.querySelector("#projection").dataset.renderer==="Canvas 2D");
  const canvas=await sampleFrames(page);
  assert.deepEqual(gpu.pixels,canvas.pixels);
  assert.ok(gpu.frames>=85 && canvas.frames>=85);
  console.log("Working scullery on a portrait projection, with dressed wet linen and both rain banks",{gpu,canvas});
}
