import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

export async function windwalkPortrait(page,folder){
  const {play}=await enter(11);
  const origin=11*960;
  await mount(page,{...play.save(),browsing:true},11,73);
  await page.waitForFunction(()=>performance.getEntriesByType("resource")
    .some(entry=>entry.name.endsWith("/assets/actors/bice-cutouts.webp")));
  await frame(page,folder,"balconies-open");
  const tail=await worldPoint(page,origin+112,258);
  const cleat=await worldPoint(page,origin+112,343);
  assert.ok(tail[0]>1 && tail[0]<390 && tail[1]>0 && tail[1]<844);
  await page.touchscreen.tap(...tail);
  await page.touchscreen.tap(...cleat);
  await page.waitForFunction(()=>{
    const save=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return save?.windwalk?.rig[0]>.98 && save.windwalk.rig[4]<.025;
  },undefined,{timeout:20000});
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  assert.ok(Math.abs(saved.actorWorldX-origin-112)<27,"Mara must have worked the real rope from the east bank");
  assert.equal(saved.windwalk.rig[2],0,"the reef cannot assign the running splice");
  await frame(page,folder,"balconies-reefed");
  console.log("Wind gangway reef worked from the eastern balcony",Math.round(saved.actorWorldX-origin),saved.windwalk.rig[4]);
}
