import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";

const photographs=[[14,186,"the-fire-behind-minas-copper"],[15,188,"the-wood-in-the-bread-oven"],
  [16,838,"the-fire-behind-neris-iron"],[26,167,"the-assay-fire-behind-its-slots"],[44,879,"the-kiln-above-the-ash"]];
export async function workingFires(page,folder){
  await tracePaint(page);
  const proof=await page.evaluate(async()=>(await import("../tests/browser/firebox-probe.mjs")).fireboxProof());
  console.log("Light and movement behind each stove fitting",JSON.stringify(proof));
  for(const p of proof){
    assert.ok(p.lean>.035 && p.held,JSON.stringify(p));
    assert.ok(p.fittings[0]<p.fittings[1]*.35 && p.fittings[1]>45,JSON.stringify(p));
    for(const screen of p.screens)assert.ok(screen.lit>45 && screen.moving>16 && screen.wall>3,JSON.stringify(p));
    assert.ok(p.damage[2]<160 && p.damage[3]<165,JSON.stringify(p));
  }
  const gas=await page.evaluate(async()=>(await import("../tests/browser/fire-emission-probe.mjs")).uncloakedFire());
  assert.ok(gas.open.brightest>60 && gas.open.total>150 && gas.around.total>60,JSON.stringify(gas));
  assert.ok(gas.climate.brightest<3 && gas.covered.brightest<3,JSON.stringify(gas));
  console.log("Native gas by its own light and behind an opaque hand",gas);
  for(const [scene,look,name] of photographs){
    const {play}=await enter(scene);
    await mount(page,{...play.save(),browsing:true},scene,look);
    await onStage(page,"firebox-iron");await frame(page,folder,name);
  }
}
