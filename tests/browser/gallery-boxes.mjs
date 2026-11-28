import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";
import { worldPoint } from "./mobile.mjs";

export async function galleryBoxes(page,folder){
  await tracePaint(page);
  const {play}=await enter(0);
  physicalWalk(play,540);
  await mount(page,{...play.save(),browsing:true},0,660);
  await onStage(page,"the-box-keepers");
  await page.touchscreen.tap(...await worldPoint(page,691,424));
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX>656);
  await page.locator("#surtitles").evaluate(e=>e.style.visibility="hidden");
  await frame(page,folder,"the-two-keepers-at-their-shutters");
  const later=await enter(7);
  await mount(page,{...later.play.save(),actorWorldX:703,browsing:true},0,642);
  await onStage(page,"the-box-keepers");
  await page.locator("#surtitles").evaluate(e=>e.style.visibility="hidden");
  await frame(page,folder,"the-thread-left-in-the-empty-box");
  const r=await page.evaluate(async()=>(await import("../tests/browser/gallery-boxes-probe.mjs")).boxOptics());
  assert.ok(r.hands>190 && r.third>70 && r.other===0,JSON.stringify(r));
  assert.ok(r.wall.gpu>350 && r.wall.canvas>350 && r.reflected>65,JSON.stringify(r));
  assert.ok(r.cast.gpu>50 && r.cast.canvas>50,JSON.stringify(r));
  for(const [through,beside] of Object.values(r.lock))
    assert.ok(through>beside*1.8 && beside>0,"light through the lock window must exceed the diffuse spill at the same distance: "+JSON.stringify(r.lock));
  console.log("Separate aperture spills, the third shutter on return, cast shadow and reflected plate",r);
}
