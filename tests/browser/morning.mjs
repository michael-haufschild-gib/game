import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { sendRoll } from "../../web/app/circles/10-square/morning/press-fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { tracePaint,onStage } from "./ink-on-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const join=63*960;
const drumOnPage=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).morning;
async function stepOn(page,dx,tooth){
  await steadyCamera(page);
  const point=await worldPoint(page,join+dx,418);
  assert.ok(point[0]>0 && point[0]<390,"The next tread has to be reachable on the phone");
  await page.touchscreen.tap(...point);
  await page.waitForFunction(n=>{
    const save=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    return save.morning?.drum[0]===n && save.morning.drum[2]===0;
  },tooth,{timeout:16000});
}
function samples(g){
  const j=g.play,start=j.morning.snapshot(62);
  physicalWalk(j,join-118);g.wait(1.4);
  const first=j.morning.snapshot(62);
  physicalWalk(j,join+105);
  for(let i=0;i<1200 && j.wasm.morning_yard(0)!==5;i++)j.tick(1/60);
  const drawing=j.morning.snapshot(62);
  assert.equal(drawing.yard[0],5);
  g.wait(16);
  return [start,first,drawing,j.morning.snapshot(62)];
}
export async function morningPortrait(page,folder){
  await tracePaint(page);
  const g=await enter(62),j=g.play;
  sendRoll(g);physicalWalk(j,join-176);
  const start={...j.save(),browsing:true};
  await mount(page,start,62,935);
  await onStage(page,"frozen-morning");await frame(page,folder,"the-upturned-houses-in-the-ice");
  assert.deepEqual((await page.evaluate(drumOnPage)).drum,[0,0,0]);
  await stepOn(page,-118,1);await onStage(page,"the-fruit-seller");
  await frame(page,folder,"the-street-turns-beneath-her-feet");
  await stepOn(page,-26,2);await stepOn(page,74,3);
  const completed=await page.evaluate(drumOnPage);
  assert.ok(Math.abs(completed.drum[1]-Math.PI)<.0002);
  const save=await page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
  await mount(page,{...save,browsing:true},63,-43);
  await onStage(page,"the-fruit-seller");await frame(page,folder,"two-cups-in-daylight");
  const r=await page.evaluate(async states=>(await import("../tests/browser/morning-probe.mjs")).projection(states),samples(g));
  assert.ok(r.press>13000 && r.square>12000 && r.open>21000 && !r.outside,JSON.stringify(r));
  assert.ok(r.hands>65 && r.stillStreet===0,JSON.stringify(r));
  const [ice,pivot,,street]=r.lights;
  assert.equal(ice.lamps.length,0);
  assert.ok(pivot.lamps.length>=3 && pivot.gained>3,JSON.stringify(pivot));
  assert.ok(pivot.lamps.every(p=>Math.abs(p[0])<95 && p[5]===0 && p[6]>p[7]*3),"every slit must light the landing without a flame");
  assert.ok(street.lamps.length===1 && street.lamps[0][7]>125 && street.gained>3,JSON.stringify(street));
  console.log("Three foot-operated stops across the last physical seam and the seller at the spout",r);
}
