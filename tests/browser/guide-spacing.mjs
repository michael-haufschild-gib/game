import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { atShoulder,wing } from "../../web/app/circles/02-lust/roofseam/rehearsal.mjs";
import { sendRoll } from "../../web/app/circles/10-square/morning/press-fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

async function touch(page,x,y){
  await steadyCamera(page);
  const point=await worldPoint(page,x,y);
  assert.ok(point[0]>0 && point[0]<390,"the footing or rope must be in the portrait window");
  await page.touchscreen.tap(...point);
}
function separate(localX){
  const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
  return Math.abs(s.actorWorldX-localX)<4 && Math.abs(s.actorWorldX-s.guide.worldX)>=43;
}
async function footprint(page){
  return page.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return {mara:s.actorWorldX,silvio:s.guide.worldX,floor:s.feetY,otherFloor:s.guide.feetY};
  });
}
async function kitchen(page,folder){
  const g=await atShoulder();
  await mount(page,{...g.play.save(),browsing:true},13,931);
  await page.waitForFunction(separate,wing-81,{timeout:16000});
  const before=await footprint(page);
  await frame(page,folder,"two-coats-on-the-rain-ramp");
  await touch(page,wing-126,331);
  await page.getByText("Thunder sail’s west clew in hand.",{exact:true}).waitFor({timeout:16000});
  await page.waitForFunction(from=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return Math.abs(s.actorWorldX-from)>10 && Math.abs(s.actorWorldX-s.guide.worldX)>=40;
  },before.mara,{timeout:10000});
  const after=await footprint(page);
  return {before,hauling:after};
}
async function morning(page,folder){
  const g=await enter(62),j=g.play,join=63*960;
  sendRoll(g);physicalWalk(j,join-176);
  await mount(page,{...j.save(),browsing:true},62,935);
  await touch(page,join-118,418);
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.morning?.drum[0]===1 && s.morning.drum[2]===0;
  },undefined,{timeout:16000});
  await page.waitForFunction(separate,join-118,{timeout:12000});
  await frame(page,folder,"two-travellers-on-the-turning-street");
  return footprint(page);
}
export async function guideSpacingPortrait(page,folder){
  const rain=await kitchen(page,folder),street=await morning(page,folder);
  console.log("Two physical standing places on the kitchen ramp and first revolving tread.",{rain,street});
}
