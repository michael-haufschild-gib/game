import assert from "node:assert/strict";
import { revisit } from "./revisit.mjs";

export async function watchCostumes(page) {
  await page.addInitScript(()=>{
    const pipeline=globalThis.CanvasRenderingContext2D.prototype;
    const draw=pipeline.drawImage,painted=new Set();
    pipeline.drawImage=function(image,...args) {
      const url=image.currentSrc;
      if(url?.endsWith("-cutouts.webp"))painted.add(url.split("/").at(-1));
      return draw.call(this,image,...args);
    };
    globalThis.paintedCostumes=()=>[...painted];
  });
}

export async function displacedCostume(page) {
  let missing=0,repair=false;
  await page.route("**/assets/actors/workshop-cutouts.webp",route=>{
    if(repair)return route.continue();
    missing++;
    return route.fulfill({contentType:"image/webp",body:"incomplete painting"});
  });
  await revisit(page,2,240);
  await page.waitForFunction(()=>globalThis.paintedCostumes().includes("household-cutouts.webp"));
  assert.ok(missing>0,"the usher’s missing costume must be requested in the child’s scene");
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey"))?.version===2);
  const baseline=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX);
  await page.locator("#picture").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(x=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX>x+19,baseline);
  const worn=await page.evaluate(()=>globalThis.paintedCostumes());
  assert.ok(!worn.includes("workshop-cutouts.webp"),"Mara can pass the moving child while the usher’s sheet is missing");
  repair=true;
  await page.waitForFunction(()=>globalThis.paintedCostumes().includes("workshop-cutouts.webp"),undefined,{timeout:14000});
  console.log("The child appeared, Mara walked and the usher regained his painted costume", {failedDecodes:missing});
}
