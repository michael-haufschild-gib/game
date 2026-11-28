import assert from "node:assert/strict";
import { atShoulder,wing } from "../../web/app/circles/02-lust/roofseam/rehearsal.mjs";
import { freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
function record(){return JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));}
async function tap(page,x,y){await page.touchscreen.tap(...await worldPoint(page,wing+x,y));}
async function ready(page,phase){
  await page.waitForFunction(phase=>JSON.parse(localStorage.getItem("ninth-bell.journey")).roofseam.fields[0]===phase,phase,
    {timeout:18000});
}
async function imageProof(page,j,delivered){
  const plain=s=>Object.fromEntries(Object.entries(s).filter(([k])=>k!=="sill"));
  const warm=await freshJourney(delivered);
  const scenes={waiting:plain(j.roofseam.snapshot(13)),warm:plain(warm.roofseam.snapshot(14)),
    floors:Array.from({length:326},(_,i)=>j.wasm.roof_sill(i-160))};
  const proof=await page.evaluate(async data=>(await import("../tests/browser/roofseam-probe.mjs")).shoulderAndHearth(data),scenes);
  assert.ok(proof.west>200&&proof.east>45,JSON.stringify(proof));
  assert.equal(proof.cold.length,1);
  assert.ok(proof.lit.length===2&&proof.lit.some(([x,y])=>Math.abs(x-84)<1&&Math.abs(y-383)<1));
  const dressed=proof.dress;
  assert.ok(Object.values(dressed.printed).every(pixels=>pixels>90),JSON.stringify(dressed));
  assert.equal(dressed.soles,4);
  assert.ok(Math.max(dressed.heelError,dressed.shovel,dressed.warmth,dressed.rain,dressed.pan)<.12,JSON.stringify(dressed));
  return proof;
}
export async function roofPortrait(page,folder){
  const g=await atShoulder(),j=g.play;
  await mount(page,{...j.save(),browsing:true},13,931);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/roof-company.webp")));
  await frame(page,folder,"the-shoulder-taking-the-rain");
  await tap(page,-126,331);
  await page.getByText("Thunder sail’s west clew in hand.",{exact:true}).waitFor({timeout:16000});
  await steadyCamera(page);await tap(page,-126,367);
  await page.waitForFunction(()=>{
    const fields=JSON.parse(localStorage.getItem("ninth-bell.journey")).roofseam.fields;
    return fields[1]>.85&&fields[6]>.2&&fields[4]<.23;
  },undefined,{timeout:18000});
  await steadyCamera(page);await tap(page,-69,352);
  await page.getByText("Short fire shovel in hand.",{exact:true}).waitFor({timeout:16000});
  const y=j.wasm.roof_sill(-31)-45;
  await steadyCamera(page);await tap(page,-15,y);
  await ready(page,7);
  const delivered=await page.evaluate(record);
  assert.ok(delivered.roofseam.fields[10]>.6);
  assert.equal(delivered.roofseam.fields[7],51);
  await mount(page,{...delivered,browsing:true},14,38);
  await ready(page,7);await frame(page,folder,"two-hands-at-the-scullery-oven");
  const proof=await imageProof(page,j,delivered);
  console.log("One west hauling hand sent rain into the east pool, and an uncovered coal reached Mina after a reload.",
    {heat:delivered.roofseam.fields[10],runout:delivered.roofseam.fields[6],...proof});
}
