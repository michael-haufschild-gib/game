import assert from "node:assert/strict";
import { freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { carpenter } from "../../web/app/circles/01-limbo/understudy/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const ORIGIN=3*960,record=() => JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function touch(page,x,y){
  await page.touchscreen.tap(...await worldPoint(page,ORIGIN+x,y));
}
async function condition(page,field,value){
  try{
    await page.waitForFunction(([index,expected])=>JSON.parse(localStorage.getItem("ninth-bell.journey"))
      .understudy?.fields[index]===expected,[field,value],{timeout:15000});
  }catch(error){
    const state=await page.evaluate(record);
    throw new Error(JSON.stringify({line:await page.locator("#line").textContent(),at:state.actorWorldX,
      eye:state.understudy,cam:state.cameraX}),{cause:error});
  }
}
async function reach(page,x,y){
  await steadyCamera(page);
  await touch(page,x,y);
  await page.getByText("Eye of the counting cord in hand.",{exact:true}).waitFor({timeout:10000});
  await steadyCamera(page);
}
async function work(page,saved,mode,folder){
  await mount(page,saved,3,900,mode);
  await frame(page,folder,"stair-"+mode);
  await reach(page,878,456);await touch(page,896,469);await condition(page,0,3);
  await reach(page,914,472);await touch(page,934,451);await condition(page,1,1);
  const state=await page.evaluate(record);
  const j=await freshJourney(state);
  assert.equal(j.trail.feet,491);
  assert.equal(j.wasm.actor_get(9),0);
  assert.equal(j.wasm.understudy_read(9),1);
  await frame(page,folder,"reeved-"+mode);
  return {feet:state.feetY,posture:j.wasm.actor_get(4)};
}
export async function understudyPortrait(page,folder) {
  const j=await carpenter();physicalWalk(j,ORIGIN+897);
  const seed={...j.save(),browsing:true};
  const gpu=await work(page,seed,"WebGPU",folder);
  await page.addInitScript(()=>Object.defineProperty(globalThis.navigator,"gpu",{value:undefined,configurable:true}));
  const paper=await work(page,seed,"Canvas 2D",folder);
  console.log("Mara tightened the same dry underfloor cord in both renderers",{gpu,paper});
}
