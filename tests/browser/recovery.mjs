import assert from "node:assert/strict";

export async function retainDevice(page) {
  await page.addInitScript(()=>{
    const adapter=globalThis.GPUAdapter?.prototype;
    if(!adapter)return;
    const create=adapter.requestDevice;
    adapter.requestDevice=async function(...args) {
      const device=await create.apply(this,args);
      globalThis.loseTheatreDevice=()=>device.destroy();
      return device;
    };
  });
}

export async function keyboardOpening(page) {
  const picture=page.locator("#picture");
  await page.keyboard.press("Tab");
  assert.equal(await picture.evaluate((n)=>n===n.ownerDocument.activeElement),true);
  await page.keyboard.press("Enter");
  await page.waitForFunction(()=>globalThis.document.querySelector("#theatre").dataset.started==="true");
  const start=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  await page.keyboard.press("Shift+ArrowRight");
  await page.waitForFunction((camera)=>{
    const record=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return record?.browsing && record.cameraX>camera+100;
  },start.cameraX);
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  assert.ok(Math.abs(after.actorWorldX-start.actorWorldX)<1,"looking along the stage must leave Mara's feet in place");
  await page.keyboard.press("Tab");await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");await page.keyboard.press("Enter");
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey"))?.locations[0]?.machine[0]===1,
    undefined,{timeout:18000});
  for(let step=0;step<12 && await picture.evaluate((n)=>n===n.ownerDocument.activeElement);step++)await page.keyboard.press("Tab");
  assert.equal(await page.locator("#sound").evaluate((n)=>n===n.ownerDocument.activeElement),true);
  console.log("Keyboard-only travel: camera pan left Mara in place, the chosen weight reached the cradle and Tab reached Sound.");
}

export async function deviceRecovery(page) {
  await page.locator("#picture").focus();await page.keyboard.press("Enter");
  await page.evaluate(()=>globalThis.loseTheatreDevice());
  await page.waitForFunction(()=>globalThis.document.querySelector("#projection").dataset.renderer==="Canvas 2D");
  await page.mouse.click(325,406);await page.mouse.click(491,287);
  await page.waitForFunction(()=>{
    const record=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return record?.actorWorldX>470 && record.locations[0]?.machine[0]===1;
  },undefined,{timeout:18000});
  console.log("After destroying the active WebGPU device, Mara crossed and hauled the lead on the replacement canvas.");
}
