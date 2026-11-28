import assert from "node:assert/strict";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { returnShift } from "../../web/app/circles/03-gluttony/hungry/fixture.mjs";
async function touch(page,x,y){
  const [px,py]=await worldPoint(page,16*960+x,y);
  const v=page.viewportSize();assert.ok(px>0&&px<v.width&&py>0&&py<v.height);
  await page.touchscreen.tap(px,py);
}
async function cast(page,from,to){
  await steadyCamera(page);await touch(page,...from);await touch(page,...to);
}
async function field(page,index,value){
  await page.waitForFunction(([n,v])=>JSON.parse(localStorage.getItem("ninth-bell.journey")).hungry?.fields[n]===v,
    [index,value],{timeout:18000});
}
async function shelter(page,folder){
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  const p=await freshJourney(saved);physicalWalk(p,18*960+70);
  const arrival={...p.save(),browsing:true};
  await mount(page,arrival,18,99);await frame(page,folder,"two-under-one-lid");
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).hungry.fields[17]>.85,undefined,{timeout:18000});
  await frame(page,folder,"taking-the-other-side-of-the-cup");
}
export async function hungryPortrait(page,folder){
  const g=await returnShift();
  g.wait(4);
  assert.ok(Math.abs(g.play.wasm.guide_get(0)-16*960-605)<5,"Silvio must leave both kitchen hands visible.");
  await mount(page,{...g.play.save(),browsing:true},16,721);
  await frame(page,folder,"the-dented-cup-and-last-heel");
  await cast(page,[737,392],[719,374]);await field(page,2,1);
  await cast(page,[696,397],[653,402]);await field(page,6,1);
  await cast(page,[658,389],[702,363]);await field(page,4,1);
  await frame(page,folder,"one-hot-mouthful");
  await cast(page,[719,374],[738,358]);await field(page,15,1);
  await shelter(page,folder);
}
