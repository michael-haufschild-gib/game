import assert from "node:assert/strict";
import { freshJourney,by as atCut,dock,move as slide } from "../../web/app/game/testing/gestures-fixture.mjs";
import { openCurrent } from "../../web/app/circles/07-violence/curtaincall/fixture.mjs";
import { readBoth } from "../../web/app/circles/07-violence/curtaincall/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const read=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function press(page,x,y,scene=47){await page.touchscreen.tap(...await worldPoint(page,scene*960+x,y));}
async function field(page,i,v){
  await page.waitForFunction(([k,n])=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))
    .curtaincall?.fields[k]===n,[i,v],{timeout:20000});
}
async function onBothCheeks(page){
  await page.waitForFunction(()=>{
    const lid=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).curtaincall?.fields[9];
    return Math.abs(lid-164)<=35 && Math.abs(lid-219)<=35;
  },undefined,{timeout:18000});
}
async function settle(page){
  await page.waitForFunction(()=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    const box=globalThis.document.querySelector(".projection").getBoundingClientRect();
    const width=Math.max(375,Math.min(960,540*box.width/box.height));
    return s.browsing || Math.abs(s.cameraX-s.actorWorldX-s.posture.facing*Math.min(214,Math.max(110,width*.33)))<1.2;
  },{},{timeout:14000});
}
async function give(page){
  await settle(page);await press(page,210,433);
  await page.getByText("Carpenter’s test board in hand.",{exact:true}).waitFor({timeout:16000});
  await settle(page);await press(page,245,410);
}
async function openWing(page,folder){
  const p=await openCurrent(),g=readBoth(p);
  slide(g,2306,147,464);g.wait(2.4);slide(g,2305,85,444);slide(g,2306,147,464);g.wait(2.6);
  atCut(p,47,206);await mount(page,{...p.save(),browsing:true},47,191);
  await frame(page,folder,"shipped-handles-clear");await give(page);await field(page,14,1);
  const opened=await freshJourney(await page.evaluate(read));assert.equal(opened.curtaincall.gate(),Infinity);
  assert.equal(opened.wasm.curtain_get(9),0);
}
async function sameInstant(page,folder){
  const p=await openCurrent(),near=atCut(p,46,732);
  slide(near,2300,790,385);atCut(p,46,823);
  await mount(page,{...p.save(),browsing:true},46,834);
  await press(page,842,382,46);await field(page,1,1);
  await frame(page,folder,"the-near-scupper");
  const opened=await freshJourney(await page.evaluate(read));atCut(opened,47,26);
  await mount(page,{...opened.save(),browsing:true},47,60);
  await press(page,22,447);await field(page,1,3);await frame(page,folder,"the-far-skeg");
  const save=await page.evaluate(read);assert.equal(save.curtaincall.fields[0],1);
}
export async function curtainCallPortrait(page,folder){
  await sameInstant(page,folder);
  await openWing(page,folder);
  const p=await openCurrent(),g=readBoth(p);
  dock(g,2307,2308);slide(g,2309,160,456);atCut(p,47,211);
  await mount(page,{...p.save(),browsing:true},47,186);
  await give(page);await field(page,13,1);await frame(page,folder,"one-cheek-tips");
  await page.waitForTimeout(2600);await settle(page);await press(page,160,456);
  await page.getByText("Long lath lid in hand.",{exact:true}).waitFor({timeout:16000});
  await settle(page);await press(page,191,456);await onBothCheeks(page);
  await give(page);await field(page,14,2);await frame(page,folder,"lid-under-working-boards");
  const next=await freshJourney(await page.evaluate(read));assert.equal(next.wasm.curtain_get(22),3);
}
