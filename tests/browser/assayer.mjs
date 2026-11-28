import assert from "node:assert/strict";
import { bench,twoSpecimens } from "../../web/app/circles/04-greed/assayer/rehearsal.mjs";
import { freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

export async function assayerPortrait(page,folder){
  const {g,dry,brass,both}=await twoSpecimens();
  g.move(2,570,381);g.wait(2.2);
  const ready=bench(g.play),origin=22*960,receipt=ready.props[3];
  assert.ok(receipt.interactive && !ready.complete);
  await mount(page,{...g.play.save(),browsing:true},22,506);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("/assayer/art/lisetta.webp")));
  await frame(page,folder,"lisetta-and-the-two-sounding-forks");
  await page.touchscreen.tap(...await worldPoint(page,origin+receipt.x,receipt.y));
  const record=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
  await page.waitForFunction(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).findings.includes(22),
    undefined,{timeout:17000});
  const save=await page.evaluate(record),read=bench(await freshJourney(save));
  await mount(page,{...save,browsing:true},22,506);
  await frame(page,folder,"the-small-sling-left-in-the-pattern");
  const changes=await page.evaluate(async rooms=>(await import("../tests/browser/assayer-probe.mjs")).physicalSigns(rooms),
    [dry,brass,both,ready,read]);
  assert.ok(changes.west>15 && changes.east>48 && changes.arm>34 && changes.loop>16,JSON.stringify(changes));
  assert.equal(changes.quiet+changes.slip,0,"The empty second glass and the returned reservation should remain legible");
  console.log("Lisetta felt both pieces and left her practice loop in the open mould",changes);
}
