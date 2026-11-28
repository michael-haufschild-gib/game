import assert from "node:assert/strict";
import { atTheModel,atTheSquare } from "../../web/app/cast/memory/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { observeWrists } from "./maras-memory-camera.mjs";

const checkpoint=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
function observed(step) {
  const book=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).drama;
  return book.scenes.find(r=>r.scene===63)?.choices.length===step;
}

async function descending(page,folder) {
  const g=await atTheModel();
  await mount(page,{...g.play.save(),browsing:true},45,573);
  await page.waitForFunction(()=>globalThis.observedMara.frames.some(p=>p.rise>7 && p.span< -6),
    undefined,{timeout:14000});
  await frame(page,folder,"mara-sees-the-fingers-under-the-iron");
  const hands=await page.evaluate(()=>globalThis.observedMara.frames.find(p=>p.rise>7 && p.span< -6));
  await page.locator("#picture").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(x=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).actorWorldX>x+10,
    g.play.trail.x);
  const moved=await page.evaluate(checkpoint);
  assert.ok(moved.actorWorldX>g.play.trail.x+10,"the player can leave the witness without acknowledging it");
  return hands;
}

function projectState(){
  const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
  const doc=globalThis.document;
  return {x:s.actorWorldX,camera:s.cameraX,feet:s.feetY,choices:s.drama.scenes.find(r=>r.scene===63),
    location:doc.querySelector("#location").textContent,line:doc.querySelector("#line").textContent,
    rect:doc.querySelector(".projection").getBoundingClientRect().toJSON(),
    live:globalThis.paintedCamera,tap:globalThis.observedMara.tap};
}
async function thePair(page,folder) {
  const {play}=await atTheSquare(),s=play.snapshot();
  await mount(page,{...play.save(),browsing:true},63,893);
  await steadyCamera(page);
  await page.waitForFunction(observed,2, {timeout:5000});
  const parcel=s.drama.objects.find(o=>o.kind==="linen-pair");
  const tap=await worldPoint(page,s.origin+parcel.x+24,parcel.y-3),screen=page.viewportSize();
  await frame(page,folder,"lucias-pair-under-the-linen");
  if(tap[0]<0||tap[0]>=screen.width||tap[1]<0||tap[1]>=screen.height){
    assert.fail("The linen is outside the aperture "+JSON.stringify({tap,parcel,box:await page.evaluate(projectState)}));
  }
  await page.touchscreen.tap(...tap);
  try{await page.waitForFunction(observed,3,{timeout:9000});}
  catch(error){
    throw Error(JSON.stringify({tap,parcel,result:await page.evaluate(projectState)}),{cause:error});
  }
  await page.evaluate(()=>{globalThis.observedMara.frames.length=0;});
  await page.waitForFunction(()=>globalThis.observedMara.frames.some(p=>p.span>27 && p.rise< -4),
    undefined,{timeout:8000});
  await frame(page,folder,"mara-and-the-two-shoes-in-daylight");
  const hands=await page.evaluate(()=>globalThis.observedMara.frames.find(p=>p.span>27 && p.rise< -4));
  const standing=await page.evaluate(checkpoint);
  await page.touchscreen.tap(...await worldPoint(page,standing.actorWorldX+standing.posture.facing*9,standing.feetY-3));
  await page.waitForFunction(observed,4);
  const seated=await page.evaluate(checkpoint);
  assert.equal(seated.drama.scenes.find(r=>r.scene===63).choices.length,4,"her own heel and Ada's reading remain usable");
  return hands;
}

export async function maraMemoryPortrait(page,folder) {
  await observeWrists(page);
  const iron=await descending(page,folder);
  const shoes=await thePair(page,folder);
  console.log("Painted wrist separation on the falling iron and daylight shoes", {iron,shoes});
}
