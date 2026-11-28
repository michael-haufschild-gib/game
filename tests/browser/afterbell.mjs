import assert from "node:assert/strict";
import { firstScore } from "../../web/app/circles/02-lust/promptwalk/drum-rehearsal.mjs";
import { freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { recorderProblem,watchRecorder } from "./afterbell-touch-probe.mjs";

const room=13,origin=room*960;
const saved=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,x,y){
  const [cx,cy]=await worldPoint(page,origin+x,y),view=page.viewportSize();
  assert.ok(cx>0&&cx<view.width&&cy>0&&cy<view.height,JSON.stringify({x,y,cx,cy}));
  await page.touchscreen.tap(cx,cy);
}
async function field(page,index,value){
  try{
    await page.waitForFunction(([i,v])=>JSON.parse(localStorage.getItem("ninth-bell.journey"))
      .locations.find(r=>r.scene===13)?.machine[i]===v,[index,value],{timeout:17000});
  }catch(error){await recorderProblem(page,"Recorder field "+index+" expected "+value,error);}
}
async function beside(page,center){
  await mount(page,{...await page.evaluate(saved),browsing:true},room,center);
}
function apparatus(j){
  const {scene,props,progress,seatShadowX,complete,feederDepth,promptwalk,hammerMarks,hammerInk}=j.snapshot();
  return {scene,props,progress,seatShadowX,complete,feederDepth,promptwalk,hammerMarks,hammerInk};
}
async function fromCrossedDrive(page,folder){
  const g=await firstScore();
  g.dock(3,8);g.move(2,659,348);g.inspect(4);g.wait(2);
  assert.equal(g.item(2).state,2);assert.equal(g.item(5).interactive,false);
  await mount(page,{...g.play.save(),browsing:true},room,693);
  const stop=g.play.trail.gate-origin+18;
  await tap(page,stop,420);
  await page.getByText(/nib scraped twice before the hammer struck/u).first().waitFor({timeout:17000});
  await beside(page,574);await frame(page,folder,"drum-reverse-purchase");
  await tap(page,535.5,323.5);await tap(page,584,345);
  await field(page,3,1);await field(page,4,0);
  return {stop,reverse:apparatus(g.play)};
}
export async function afterBellPortrait(page,folder){
  await watchRecorder(page);
  const {stop,reverse}=await fromCrossedDrive(page,folder);
  await beside(page,610);await tap(page,536,381);await field(page,4,1);
  await beside(page,696);await frame(page,folder,"drum-open-flax-eye");
  await tap(page,stop,420);
  await page.getByText(/hook has lifted out of the flax eye/u).first().waitFor({timeout:17000});
  const eligible=await page.evaluate(saved);
  assert.equal(eligible.findings.includes(13),false);
  const forward=apparatus(await freshJourney(eligible));
  const glass=await page.evaluate(async room=>(await import("../tests/browser/afterbell-mirror-probe.mjs")).readGlass(room),forward);
  for(const track of [glass.house,glass.desk])assert.ok(track[0]>12 && track[1]>12 && track[2]===0,JSON.stringify(glass));
  for(const [i,red] of glass.returnRed.entries())assert.ok(red>glass.deskRed[i]+12,JSON.stringify(glass));
  const [locked,free]=await page.evaluate(async pair=>(await import("../tests/browser/afterbell-probe.mjs")).readDrive(pair),[reverse,forward]);
  assert.ok(locked.crossing>=12&&free.crossing<locked.crossing/2,JSON.stringify({locked,free}));
  assert.ok(locked.dog>free.dog+7&&free.openEye>locked.openEye+8,JSON.stringify({locked,free}));
  await beside(page,662);await tap(page,676,377);await field(page,6,1);
  const heard=await page.evaluate(saved);
  assert.ok(heard.findings.includes(13));
  assert.deepEqual(heard.promptwalk,eligible.promptwalk,"unhooking the false voice must preserve both original recordings");
  await page.getByText(/Two r’s/u).first().waitFor({timeout:10000});
  console.log("Two registered runs, each trace on paper and silver, and a flax eye Mara lifts herself",{locked,free,glass});
}
