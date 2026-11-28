import assert from "node:assert/strict";
import { atMooring,throughHood,walkToArch } from "../../web/app/circles/05-wrath/styx/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
function state(j){const r=j.snapshot();return {scene:r.scene,styx:r.styx};}
export async function styxPortrait(page,folder){
  const dry=await throughHood(),wet=await throughHood(true);
  const word=await walkToArch(0),stitch=await walkToArch(1);
  const changes=await page.evaluate(async rooms=>(await import("../tests/browser/styx-probe.mjs")).readFigures(rooms),
    [state(dry.j),state(wet.j),state(word),state(stitch)]);
  assert.ok(changes.lips>60&&changes.fingers>20&&changes.arch>20,JSON.stringify(changes));
  assert.equal(changes.dock+changes.gauge,0);
  const bank=await atMooring();
  await mount(page,{...bank.play.save(),browsing:true},28,467);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/styx/art/the-sullen.webp")));
  await frame(page,folder,"the-fist-at-the-air-hole");
  const hitch=bank.item(2);
  await page.touchscreen.tap(...await worldPoint(page,28*960+hitch.x,hitch.y));
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.locations.find(l=>l.scene===28)?.machine[2]===1;
  },undefined,{timeout:18000});
  await mount(page,{...dry.j.save(),browsing:true},28,465);
  await frame(page,folder,"the-mouth-he-gives-her");
  await mount(page,{...word.save(),browsing:true},34,751);
  await frame(page,folder,"their-mouths-below-dis");
  console.log("The ferry changed two profiles and the receiving fingers; both old hearing choices reach the far arch",changes);
}
