import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { rawToWorldY } from "../../web/app/scenery/plates/registration.js";
import { frame,mount } from "./checkpoint-stage.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const origin=15*960;
async function address(page,x,rawY,words,boot){
  const p=await worldPoint(page,origin+x,rawToWorldY(15,x,rawY));
  const b=await page.locator("#projection").boundingBox();
  assert.ok(p[0]>b.x && p[1]>b.y && p[0]<b.x+b.width && p[1]<b.y+b.height);
  await page.touchscreen.tap(...p);
  await page.waitForFunction(text=>globalThis.document.querySelector("#line").textContent.includes(text),words,{timeout:18000});
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  assert.ok(Math.abs(state.actorWorldX-origin-boot)<3 && Math.abs(state.feetY-423)<1,
    "The reply must come after Mara takes her place on the dry floor");
  return state;
}
export async function breadListenersPortrait(page,folder){
  const g=await enter(15);
  await tracePaint(page);
  await mount(page,{...g.play.save(),browsing:true},15,439);
  await onStage(page,"the-fourth-bowl");
  const waiting=await address(page,421,244,"We used to set four places",396.4);
  assert.ok(!waiting.findings.includes(15));
  await frame(page,folder,"tecla-guards-the-deep-tin");
  await address(page,455,244,"second heel for the walk",479.3);
  g.dock(0,11);g.dock(1,12);g.dock(3,13);g.inspect(7);g.wait(2);
  g.move(5,620,392);g.dock(2,1);g.wait(2);g.inspect(6);
  for(let i=0;i<1800 && g.play.wasm.meter(43)<1;i++)g.play.tick(1/60);
  assert.equal(g.play.wasm.meter(43),1,"The loaded skep must reach the oven before this return");
  await mount(page,{...g.play.save(),browsing:true},15,439);
  await onStage(page,"the-fourth-bowl");
  const end=await address(page,423,272,"bread can stay in the deep one",396.4);
  assert.ok(!end.findings.includes(15),"Listening must leave the tally for Mara to read separately");
  await address(page,457,267,"hard end for my walk",479.3);
  await frame(page,folder,"livia-opens-the-worn-fold");
}
