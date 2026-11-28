import assert from "node:assert/strict";
import { worldPoint } from "./mobile.mjs";

export async function bootContactPortrait(page){
  const caption=await page.locator("#rope-caption").boundingBox();
  await page.touchscreen.tap(caption.x+caption.width/2,caption.y-15);
  await page.waitForFunction(()=>globalThis.document.querySelector("#theatre").dataset.started==="true");
  const iron=await worldPoint(page,325,406),cradle=await worldPoint(page,491,286);
  await page.touchscreen.tap(...iron);await page.touchscreen.tap(...cradle);
  await page.waitForFunction(()=>{
    const saved=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return saved?.locations?.find(s=>s.scene===0)?.machine[0]===1;
  },undefined,{timeout:16000});
  const proof=await page.evaluate(async()=>(await import("../tests/browser/boot-contact-probe.mjs")).examineBoots());
  assert.ok(proof.backing.hitched&&proof.backing.travel>75&&proof.backing.pairs>45,
    "the loaded iron must cross while a painted sole bears on the same floorboard: "+JSON.stringify(proof.backing));
  for(const actor of proof.slope)
    assert.ok(actor.difference>19&&actor.error<.1&&actor.material.every(count=>count>=3),
      "each leather cutout meets its own part of the ramp: "+JSON.stringify(actor));
  console.log("Opening touch and the two painted soles measured at their bonded leather",proof);
}
