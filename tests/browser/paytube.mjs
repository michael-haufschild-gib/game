import assert from "node:assert/strict";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { freshJourney,by,dock } from "../../web/app/game/testing/gestures-fixture.mjs";
import { paidRail,returnToLanding } from "../../web/app/circles/04-greed/paytube/fixture.mjs";
import { witness } from "../../web/app/circles/04-greed/paytube/rehearsal.mjs";

const fromStorage=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,scene,x,y){
  const [sx,sy]=await worldPoint(page,scene*960+x,y),view=page.viewportSize();
  assert.ok(sx>=0&&sx<view.width&&sy>0&&sy<view.height,"The fitting fell outside the phone "+[scene,x,y,sx,sy]);
  await page.touchscreen.tap(sx,sy);
}
async function place(page,source,to){
  await steadyCamera(page);await tap(page,26,...source);await tap(page,26,...to);
}
async function field(page,i,v){
  await page.waitForFunction(([n,value])=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))
    .paytube?.fields[n]===value,[i,v],{timeout:18000});
}
async function theTwoWindows(page,folder){
  const p=await paidRail();
  const west=by(p,25,702);
  west.wait(3);
  assert.ok(Math.abs(p.wasm.guide_get(0)-25*960-648)<5,"Silvio must have reached the side of the counter.");
  await mount(page,{...p.save(),browsing:true},25,737);await frame(page,folder,"leda-at-the-source");
  dock(west,2700,2702);const g=by(p,26,60);g.wait(2);
  await mount(page,{...p.save(),browsing:true},26,85);
  await place(page,[48,363],[18,370]);await field(page,1,1);
  await place(page,[65,405],[97,381]);await field(page,2,1);
  await frame(page,folder,"sera-at-the-two-windows");
}
async function putRight(page,folder){
  const p=await paidRail();witness(p);by(p,26,153);
  const save={...p.save(),browsing:true};
  await mount(page,save,26,138);
  await place(page,[65,405],[213,360]);await field(page,4,1);
  await frame(page,folder,"sera-repaid-in-copper");
  await mount(page,save,26,138);
  await place(page,[128,342],[213,360]);await field(page,6,0);
  const cold=await freshJourney(await page.evaluate(fromStorage));
  assert.equal(cold.wasm.paytube_get(4),0);
  await place(page,[203,371],[101,342]);await field(page,6,1);
  await place(page,[178,349],[101,342]);await field(page,5,1);
  await place(page,[101,342],[213,360]);await field(page,4,2);
  await frame(page,folder,"the-box-candle-at-the-lower-step");
  const final=await freshJourney(await page.evaluate(fromStorage));
  assert.equal(final.wasm.paytube_get(22),2);
  assert.equal(final.paytube.gate(),Infinity);
}
export async function payTubePortrait(page,folder){
  await theTwoWindows(page,folder);
  await putRight(page,folder);
  const g=await returnToLanding(false);
  await mount(page,{...g.play.save(),browsing:true},29,744);
  await frame(page,folder,"the-millers-unsupported-foot");
  await steadyCamera(page);await tap(page,29,705,383);await tap(page,29,725,387);
  await field(page,10,1);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).paytube.fields[27]>.95,undefined,{timeout:18000});
  await frame(page,folder,"both-shoes-on-the-lower-stair");
}
