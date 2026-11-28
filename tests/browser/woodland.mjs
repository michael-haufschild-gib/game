import assert from "node:assert/strict";
import { enter,freshJourney,by as at,anyId as kind } from "../../web/app/game/testing/gestures-fixture.mjs";
import { boards,hear,see } from "../../web/app/circles/07-violence/woodland/walk.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

async function gallery(page,folder) {
  const {play}=await enter(48),g=at(play,42,322);
  g.dock(kind(g,1500),kind(g,1502));
  await mount(page,play.save(),42,204);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("woodland-flats.webp")));
  await frame(page,folder,"woodland-at-rest");
  const point=await worldPoint(page,42*960+229,432);
  await page.touchscreen.tap(...point);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).woodland.fields[1]===2,undefined,{timeout:16000});
  await frame(page,folder,"woodland-caught");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  const j=await freshJourney(saved);
  see(at(j,43,165));
  await mount(page,j.save(),43,206);await frame(page,folder,"woodland-linen");
  at(j,45,170);hear(j);hear(j);
  return j.save();
}
async function balance(page,saved,road,folder) {
  const j=await freshJourney(saved);
  hear(j,road-1);
  await mount(page,j.save(),45,180);await frame(page,folder,"woodland-choice-"+road);
  const g=at(j,48,394);
  boards(g);
  g.move(kind(g,1505),road===1?828:888,404);
  g.wait(2);
  const x=road===1?809:897;
  await mount(page,j.save(),48,x);
  const wrist=await worldPoint(page,48*960+x,371);await page.touchscreen.tap(...wrist);
  await page.waitForFunction(route=>JSON.parse(localStorage.getItem("ninth-bell.journey")).woodland.fields[5]===route,road,{timeout:17000});
  await frame(page,folder,"woodland-wrist-"+road);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("woodland/murmur.mp3")),undefined,{timeout:12000});
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  assert.equal(after.drama.scenes.find(d=>d.scene===45).choices[2],road-1);
  assert.ok(Math.abs(after.actorWorldX-48*960-x)<26);
  return Math.round(after.actorWorldX-48*960);
}
export async function woodlandPortrait(page,folder){
  const before=await gallery(page,folder),feet=[];
  const motion=await page.evaluate(async()=>(await import("../tests/browser/woodland-probe.mjs")).canopyResponse());
  assert.ok(motion.first[0]>100&&motion.first[1]===0,"the willow must move visibly upstage before the heavier oak");
  assert.ok(motion.later.every(n=>n>100),"all three painted crowns must eventually turn above Mara’s head");
  for(const road of [1,2])feet.push(await balance(page,before,road,folder));
  console.log("Changed crown pixels after a bank splash and Mara's stance under both shelters",{motion,feet});
}
