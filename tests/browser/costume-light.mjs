import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { timeCallbacks } from "./frame-time.mjs";

export async function slideLamp(page){
  const g=await enter(1),start=g.play.save();
  await mount(page,{...start,browsing:true},1,393);
  for(const x of [g.item(0).x,486]){
    const point=await worldPoint(page,960+x,400),size=page.viewportSize();
    assert.ok(point[0]>0 && point[0]<size.width && point[1]>0 && point[1]<size.height);
    await page.touchscreen.tap(...point);
  }
  const stored=await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s?.locations?.some(r=>r.scene===1 && r.machine[0]>.87)?s:null;
  },undefined,{timeout:18000});
  return [start,await stored.jsonValue()];
}
export async function costumePortrait(page){
  await timeCallbacks(page);
  const saves=await slideLamp(page);
  const timing=await page.evaluate(()=>{
    const times=globalThis.frameSample().map(([,ms])=>ms).sort((a,b)=>a-b);
    return {frames:times.length,median:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)]};
  });
  const measured=await page.evaluate(async records=>
    (await import("../tests/browser/costume-light-probe.mjs")).examineCostumes(records),saves);
  assert.ok(measured.east[0]-measured.west[0]>170,"The ordinary rail lamp must cross the stationary figures");
  for(const run of measured.samples){
    assert.ok(run.alpha.every(a=>a.error<=1),JSON.stringify({role:run.role,facing:run.facing,alpha:run.alpha}));
    for(const plate of [run.gpu,run.canvas]){
      assert.equal(plate.outside,0,"Neither the wall nor the floor may pick up a garment fold");
      for(const region of ["face","coat","sleeve"]){
        const part=plate[region];
        assert.ok(part.count>9 && part.reversed>1 && part.separation>1,
          JSON.stringify({role:run.role,facing:run.facing,changedSleeves:run.changedSleeves,
            renderer:plate===run.gpu?"WebGPU":"Canvas",region,...part}));
      }
    }
  }
  const candle=await page.evaluate(async()=>
    (await import("../tests/browser/costume-wick-probe.mjs")).crossSeamCandle());
  assert.ok(candle.changed>24 && candle.alpha<=1,JSON.stringify(candle));
  console.log("The fitted lamp crosses two painted actors in both directions",JSON.stringify(measured));
  console.log("Mara’s carried wick reaches the guide in the preceding wing",candle);
  console.log("Submitted hand-operated scene frames in milliseconds",timing);
}
