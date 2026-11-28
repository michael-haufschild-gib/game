import assert from "node:assert/strict";
import { justBeforeSigning } from "../../web/app/circles/09-treachery/signing/fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { observeWrists } from "./maras-memory-camera.mjs";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";

function progress([scene,count]){
  const save=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
  return save.drama.scenes.find(row=>row.scene===scene)?.choices.length===count;
}
async function tapAt(page,scene,x,y) {
  const position=await worldPoint(page,scene*960+x,y);
  const view=page.viewportSize();
  assert.ok(position[0]>0 && position[0]<view.width,"the actual paper must be inside the portrait");
  await page.touchscreen.tap(...position);
}
async function sign(page,folder){
  const play=await justBeforeSigning(1);
  await mount(page,{...play.save(),browsing:true},61,878);
  await steadyCamera(page);
  await frame(page,folder,"the-open-line-and-the-left-handed-player");
  await tapAt(page,61,874,338);
  await page.waitForFunction(progress,[61,1],{timeout:25000});
  await page.waitForFunction(()=>globalThis.document.querySelector("#line").textContent.includes("early"));
  await page.waitForFunction(()=>globalThis.observedMara.frames.length>5);
  await page.evaluate(()=>{globalThis.observedMara.frames.length=0;});
  await tapAt(page,61,882,343);
  await page.waitForFunction(()=>globalThis.observedMara.frames.some(f=>Math.abs(f.span)>10 && f.rise<-3),
    undefined,{timeout:18000});
  await frame(page,folder,"mara-pins-the-account-while-she-signs");
  await page.waitForFunction(progress,[61,2],{timeout:20000});
  await tapAt(page,61,893,354);
  await page.waitForFunction(progress,[61,3],{timeout:20000});
  assert.match(await page.locator("#line").textContent(),/fiddler/u);
  return play.save().drama.scenes.find(s=>s.scene===6);
}
async function boot(page,folder,previous){
  const {play}=await enter(63);
  physicalWalk(play,63*960+852);
  const last=play.save();last.drama.scenes.push(previous);
  await mount(page,{...last,browsing:true},63,843);
  await steadyCamera(page);
  await frame(page,folder,"the-new-sheet-at-the-clerks-front-boot");
  await tapAt(page,63,835,413);
  await page.waitForFunction(progress,[63,1],{timeout:20000});
  const storage=await page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
  assert.equal(storage.drama.scenes.find(s=>s.scene===63).choices.length,1);
  return {instrument:8,boot:[835,413],scene:63};
}
export async function signatureLeafPortrait(page,folder){
  await observeWrists(page);
  return boot(page,folder,await sign(page,folder));
}
