import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount,frame,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const origin=40*960;
const record=()=>JSON.parse(localStorage.getItem("ninth-bell.journey"));
async function seen(page,index,value) {
  await page.waitForFunction(([k,n])=>JSON.parse(localStorage.getItem("ninth-bell.journey"))
    ?.peepshow?.fields[k]===n,[index,value],{timeout:18000});
}
async function touch(page,x,y) {
  await page.touchscreen.tap(...await worldPoint(page,origin+x,y));
}
async function picture(page,eye) {
  const j=await freshJourney(await page.evaluate(record));
  // Restore the actual viewing angle for the optical comparison by using
  // the genuine feet and placed rail in this checkpoint.
  for(let i=0;i<5;i++)j.tick(1/60);
  const s=j.peepshow.snapshot(40);
  assert.ok(Math.abs(s.eye-eye)<4.5,`eye at ${s.eye}, expected ${eye}`);
  return s;
}
export async function peepshowPortrait(page,folder) {
  const g=await enter(40);
  g.dock(1,4);g.move(0,473+43*Math.sin(.63),336-43*Math.cos(.63));
  g.move(2,567,391);g.proof(3);
  physicalWalk(g.play,origin+801);
  await mount(page,{...g.play.save(),browsing:true},40,861);
  await steadyCamera(page);await touch(page,860,391);await seen(page,2,1);
  await page.getByText("Leather cheek rest in hand.",{exact:true}).waitFor();
  const first=await picture(page,838);await frame(page,folder,"prompt-box-post");
  await steadyCamera(page);await touch(page,888,391);await seen(page,2,2);
  await seen(page,0,866);
  const second=await picture(page,866);await frame(page,folder,"prompt-box-hands");
  const marks=await page.evaluate(async ([a,b])=>(await import("../tests/browser/peepshow-probe.mjs")).viewsOfTheRail(a,b),[first,second]);
  assert.ok(marks.fingers>30 && marks.passengers>35);
  assert.equal(marks.post,0,"the front post must remain stationary while the hidden hands emerge");
  console.log("Two occupied sightlines through the restored miniature",marks);
}
