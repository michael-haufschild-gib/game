import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { clearElbow,raiseSail } from "../../web/app/circles/02-lust/promptwalk/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const record=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,scene,x,y){
  await page.touchscreen.tap(...await worldPoint(page,scene*960+x,y));
}
async function operate(page,scene,control,to){
  await steadyCamera(page);
  await tap(page,scene,control[0],control[1]);
  await page.getByText(control[2]+" in hand.",{exact:true}).waitFor({timeout:15000});
  await steadyCamera(page);
  await tap(page,scene,...to);
}
async function committed(page,index,low,high){
  await page.waitForFunction(([at,min,max])=>{
    const f=JSON.parse(localStorage.getItem("ninth-bell.journey")).promptwalk.fields;
    return f[at]>=min&&f[at]<=max;
  },[index,low,high],{timeout:14000});
}
async function inBalcony(page,folder){
  const j=await raiseSail(await enter(8));
  physicalWalk(j,8*960+841);
  await mount(page,{...j.save(),browsing:true},8,860);
  await frame(page,folder,"upper-walk");
  const lead=[861,332,"Door hauling lead"];
  await operate(page,8,lead,[922,332]);await committed(page,2,9,11);
  await frame(page,folder,"jamb-impression");
  await operate(page,8,[802,347,"Felt door shoe"],[829,347]);await committed(page,0,.45,.49);
  await operate(page,8,[922,332,lead[2]],[861,332]);await committed(page,1,0,.01);
  await operate(page,8,lead,[922,332]);await committed(page,2,115,124);
  await operate(page,8,[873,288,"Sooted cuff slip"],[908,306]);await committed(page,3,2,2);
  const saved=await page.evaluate(record);
  assert.ok(Math.abs(saved.actorWorldX-8*960-908)<25);
  return saved;
}
async function atDesk(page,upstairs,folder){
  const j=await freshJourney(upstairs);clearElbow(j);physicalWalk(j,9*960+865);
  await mount(page,{...j.save(),browsing:true},9,870);
  const pen="Split-paper carriage";
  await operate(page,9,[834,405,pen],[922,405]);await committed(page,6,40,40);
  const missed=await page.evaluate(record);
  assert.equal(missed.promptwalk.fields[7],0);
  await frame(page,folder,"desk-floor-blow");
  await operate(page,9,[813,443,"Bridge of the writing needle"],[855,443]);await committed(page,4,.77,.81);
  await operate(page,9,[922,405,pen],[834,405]);await committed(page,6,0,0);
  await operate(page,9,[834,405,pen],[922,405]);await committed(page,7,1,1);
  await frame(page,folder,"desk-two-strokes");
  return [missed,await page.evaluate(record)];
}
export async function recordingWalksPortrait(page,folder){
  const up=await inBalcony(page,folder),[missed,lower]=await atDesk(page,up,folder);
  const prior=await freshJourney(missed),j=await freshJourney(lower),p=j.snapshot().promptwalk;
  assert.equal(p.cuff,2);assert.ok(p.lower[33]>.45&&p.upper[33]===0);
  assert.equal(j.wasm.actor_get(9),0);
  const loads=await page.evaluate(()=>performance.getEntriesByType("resource")
    .filter(e=>e.name.includes("/promptwalk/")).map(e=>e.name.split("/").at(-1)));
  assert.ok(loads.includes("nib.mp3")&&loads.includes("knock.mp3"));
  const prints=await page.evaluate(async pair=>(await import("../tests/browser/recording-probe.mjs")).comparePrints(pair),
    [prior.snapshot().promptwalk,p]);
  assert.equal(prints.upper,0);assert.ok(prints.firstNib>3&&prints.secondNib>3,"both late grooves must exist on the painted lower paper");
  console.log("Portrait touches placed the wedding cuff and recorded both late strokes",{feet:j.trail.feet,prints,loads});
}
