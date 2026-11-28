import assert from "node:assert/strict";
import { follow,sendAsh,until } from "../../web/app/circles/07-violence/ashboard/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const saved=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
export async function ashBoardPortrait(page,folder){
  const g=await follow(),j=g.play,w=j.wasm;
  sendAsh(g);
  until(j,()=>w.ashboard_read(10)>0&&w.ashboard_read(7)>.3,"The edge should be wet before a brace is seated");
  await mount(page,{...j.save(),browsing:true},44,789);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("/ashboard/art/two-workers.webp")));
  await frame(page,folder,"cold-foot-in-the-ash-wash");
  await steadyCamera(page);
  const heel=j.snapshot().props.find(p=>p.kind===2601);
  await page.touchscreen.tap(...await worldPoint(page,44*960+heel.x,heel.y));
  await page.getByText("Oak heel wedge in hand.",{exact:true}).waitFor({timeout:16000});
  await steadyCamera(page);
  await page.touchscreen.tap(...await worldPoint(page,44*960+701,363));
  await page.waitForFunction(()=>{
    const f=JSON.parse(localStorage.getItem("ninth-bell.journey")).ashboard.fields;
    return f[0]===5&&f[12]===2&&f[3]>.18&&f[3]<.97;
  },undefined,{timeout:17000});
  await frame(page,folder,"white-stocking-in-the-wash");
  const state=await page.evaluate(saved);
  assert.ok(state.ashboard.fields[4]>.83&&state.ashboard.fields[8]>.25);
  assert.equal(state.ashwood.volumes[9],0);
  console.log("Phone touch seated the wedge beneath a stained board, and the boy gave up his dry half",
    {stain:state.ashboard.fields[8],offer:state.ashboard.fields[12],actor:state.actorWorldX});
}
