import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

export async function coldBreath(page){
  const g=await enter(56),start=g.origin+250,wanted=g.origin+187;
  physicalWalk(g.play,start);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await mount(page,{...g.play.save(),browsing:true},56,229);
  await page.touchscreen.tap(...await worldPoint(page,wanted,422));
  const proof=await page.evaluate(async x=>(await import("../tests/browser/breath-probe.mjs")).coldOptics(x),wanted);
  assert.ok(proof.count>=4 && proof.oldest<proof.youngest-3,JSON.stringify(proof));
  for(const exposure of [proof.gpu,proof.canvas]){
    assert.ok(exposure.changed>=14 && exposure.loose===0 && exposure.gain>25,JSON.stringify(proof));
  }
  console.log("Mara's left-facing breath registered against the ice",proof);
}
