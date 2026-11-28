import assert from "node:assert/strict";
import { firstScore } from "../../web/app/circles/02-lust/promptwalk/drum-rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

function loom(g){
  const r=g.play.snapshot();
  return {props:r.props,promptwalk:r.promptwalk,progress:0,feederDepth:r.feederDepth,seatShadowX:r.seatShadowX};
}
export async function drumPortrait(page,folder){
  const light=await firstScore(850),heavy=await firstScore(858);
  const bands=await page.evaluate(async rolls=>(await import("../tests/browser/drum-probe.mjs")).compareTwoRolls(rolls),
    [loom(light),loom(heavy)]);
  assert.equal(bands.upper,0);
  assert.ok(bands.first>3&&bands.second>3,JSON.stringify(bands));
  await mount(page,{...heavy.play.save(),browsing:true},13,605);
  await page.touchscreen.tap(...await worldPoint(page,13*960+536,381));
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("/promptwalk/stroke.mp3")));
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).locations
    .some(r=>r.scene===13&&r.machine[4]===1));
  await frame(page,folder,"two-impressions-on-the-drum");
  const heard=await page.evaluate(()=>performance.getEntriesByType("resource")
    .map(e=>e.name.split("/").at(-1)).filter(name=>["knock.mp3","stroke.mp3"].includes(name)));
  assert.ok(heard.includes("knock.mp3")&&heard.includes("stroke.mp3"));
  console.log("Two lower writing regions changed independently of the upper paper before the spoken name",{bands,heard});
}
