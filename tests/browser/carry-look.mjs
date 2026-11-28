import assert from "node:assert/strict";
import { revisit } from "./revisit.mjs";
import { worldPoint } from "./mobile.mjs";

export async function sweep(page,x,y,end) {
  const touch=await page.context().newCDPSession(page);
  try {
    await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    for(let i=1;i<=5;i++) {
      await touch.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+(end-x)*i/5,y}]});
      await page.evaluate(()=>new Promise(globalThis.requestAnimationFrame));
    }
    await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  } finally { await touch.detach(); }
}

export async function carryLook(page) {
  await revisit(page,2,390);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).version===2);
  const checkpoint=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  const origin=2*960;
  // Approach the sack from the right. Both the near edge and the later camera
  // position matter on a portrait stage where the last tread starts offscreen.
  let [x,y]=await worldPoint(page,origin+342,410);
  if(x<10) {
    const initial=(await checkpoint()).cameraX;
    await sweep(page,90,225,330);
    await page.waitForFunction(start=>JSON.parse(localStorage.getItem("ninth-bell.journey")).cameraX<start-100,initial);
    [x,y]=await worldPoint(page,origin+342,410);
  }
  assert.ok(x>0 && x<390,"the working bag must be physically onscreen");
  await page.touchscreen.tap(x,y);
  await page.waitForFunction(()=>/wet sandbag in hand/i.test(globalThis.document.querySelector("#line").textContent));
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return !s.browsing && Math.abs(s.cameraX-(s.actorWorldX-375*.33))<12;
  },undefined,{timeout:7000});
  const before=(await checkpoint()).cameraX;
  await sweep(page,320,248,100);
  try {
    await page.waitForFunction(start=>{
      const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
      return s.browsing && s.cameraX>start+70;
    },before,{timeout:7000});
  } catch(error) {
    const after=await checkpoint();
    throw new Error("Camera before "+before+", after "+after.cameraX+"; "+await page.locator("#line").textContent(),{cause:error});
  }
  assert.match(await page.locator("#line").textContent(),/wet sandbag in hand/i);
  let last=await worldPoint(page,origin+638,410);
  if(last[0]>377) {
    const camera=(await checkpoint()).cameraX;
    await sweep(page,235,248,105);
    await page.waitForFunction(start=>JSON.parse(localStorage.getItem("ninth-bell.journey")).cameraX>start+75,camera);
    last=await worldPoint(page,origin+638,410);
  }
  assert.ok(last[0]>=0 && last[0]<390,"the last timber must be visible to this touch");
  await page.touchscreen.tap(...last);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).locations
    .find(room=>room.scene===2)?.machine[1]===3,undefined,{timeout:18000});
  const result=await checkpoint();
  assert.ok(result.actorWorldX>origin+590,"Mara carried the bag into the far side of the house");
  console.log("The one-finger sweep kept the sandbag. Mara carried it to the revealed outer tread.",result.actorWorldX);
}
