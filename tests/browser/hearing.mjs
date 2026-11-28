import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { boardCompany,outfit,releasePetitioners } from "../../web/app/circles/05-wrath/hearing/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const save=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,scene,x,y){await page.touchscreen.tap(...await worldPoint(page,scene*960+x,y));}
async function move(page,scene,from,to,label){
  await steadyCamera(page);await tap(page,scene,...from);
  await page.getByText(label+" in hand.",{exact:true}).waitFor({timeout:15000});
  await steadyCamera(page);await tap(page,scene,...to);
}
async function committed(page,index,lo,hi){
  await page.waitForFunction(([i,a,b])=>{
    const n=JSON.parse(localStorage.getItem("ninth-bell.journey")).hearing.fields[i];
    return n>=a&&n<=b;
  },[index,lo,hi],{timeout:18000});
}
async function atTheWindows(page,j,folder){
  physicalWalk(j,30*960+774);
  const clear=j.hearing.snapshot(30);
  await mount(page,{...j.save(),browsing:true},30,778);
  await tap(page,30,872,359);await committed(page,14,16,16);
  await move(page,30,[667,378],[707,378],"Petition warp handpiece");
  await committed(page,7,786,805);
  await frame(page,folder,"remi-behind-the-hood");
  const west=await freshJourney(await page.evaluate(save));
  physicalWalk(west,31*960+47);
  await mount(page,{...west.save(),browsing:true},31,26);
  const x=19+44*west.wasm.hearing_read(2);
  await move(page,31,[x,404],[55.6,404],"Low-quay running lead");
  await committed(page,7,905,923);
  await frame(page,folder,"ilda-behind-the-hood");
  const east=await freshJourney(await page.evaluate(save));
  const pixels=await page.evaluate(async snapshots=>(await import("../tests/browser/hearing-probe.mjs")).silhouettes(snapshots),
    [clear,west.hearing.snapshot(30),east.hearing.snapshot(30)]);
  assert.ok(pixels.first[0]>25&&pixels.first[1]<9,"only Remi’s eye should lose the red cuff first "+JSON.stringify(pixels));
  assert.ok(pixels.second[1]>25&&pixels.second[0]<9,"the other eye must see the canvas after the boat passes "+JSON.stringify(pixels));
  return pixels;
}
async function recordAddress(page,opened,side,folder){
  const j=await freshJourney(opened);outfit(j,side);boardCompany(j);
  await mount(page,{...j.save(),browsing:true},31,45);
  await move(page,31,[43,433],[43,381],"Boarding fork");await committed(page,6,0,.05);
  await move(page,31,[63,404],[side===1?51.8:52.7,404],"Low-quay running lead");
  await committed(page,7,side===1?868:879,side===1?878:892);
  await steadyCamera(page);await tap(page,31,71,421);await committed(page,0,5,5);
  const r=await page.evaluate(save),w=(await freshJourney(r)).wasm;
  assert.equal(w.hearing_read(1),side);
  assert.ok(r.hearing.fields[17]>.49&&r.hearing.fields[18]>.49);
  await frame(page,folder,"address-"+(side===1?"from-the-boat":"from-the-quay"));
}
export async function hearingPortrait(page,folder){
  const j=releasePetitioners(await enter(30)),opened=j.save(),sight=await atTheWindows(page,j,folder);
  for(const side of [1,2])await recordAddress(page,opened,side,folder);
  const files=await page.evaluate(()=>performance.getEntriesByType("resource").map(e=>e.name.split("/").at(-1)));
  assert.ok(files.includes("petition-company.webp")&&files.includes("warp.mp3"));
  console.log("Touch-operated hearing from both banks, with each witness’s independently occluded cuff",sight);
}
