import { revisit } from "./revisit.mjs";
import assert from "node:assert/strict";

export async function timeCallbacks(page) {
  await page.addInitScript(()=>{
    const frames=[];
    let submitted=0;
    const queue=globalThis.GPUQueue?.prototype;
    if(queue){
      const original=queue.submit;
      queue.submit=function(...args){submitted++;return original.apply(this,args);};
    }
    const raster=globalThis.CanvasRenderingContext2D.prototype,set=raster.setTransform;
    let screen=null;
    raster.setTransform=function(...args){
      if(this.canvas===screen)submitted++;
      return set.apply(this,args);
    };
    const schedule=globalThis.requestAnimationFrame.bind(globalThis);
    globalThis.requestAnimationFrame=callback=>schedule(time=>{
      screen=globalThis.document.querySelector("canvas.projection");
      const tick=performance.now(),before=submitted;
      callback(time);
      if(submitted!==before && frames.length<300)frames.push([time,performance.now()-tick]);
    });
    globalThis.frameSample=(clear=false)=>clear?frames.splice(0):frames.slice();
  });
}
function percentile(values,at) {return [...values].sort((a,b)=>a-b)[Math.floor((values.length-1)*at)];}
export async function sampleFrames(page) {
  await page.evaluate(()=>globalThis.frameSample(true));
  await page.waitForFunction(()=>globalThis.frameSample().length>=85,undefined,{timeout:45000});
  const sample=await page.evaluate(()=>({
    frames:globalThis.frameSample(),width:globalThis.document.querySelector(".projection").width,
    height:globalThis.document.querySelector(".projection").height,
  }));
  const intervals=sample.frames.slice(1).map(([at],i)=>at-sample.frames[i][0]);
  const costs=sample.frames.map(([,ms])=>ms);
  assert.ok(costs.some(x=>x>0) && intervals.every(x=>x>0));
  return {pixels:[sample.width,sample.height],frames:sample.frames.length,
    cpuMedian:percentile(costs,.5),cpuP95:percentile(costs,.95),
    intervalMedian:percentile(intervals,.5),intervalP95:percentile(intervals,.95)};
}
export async function stageTiming(page) {
  for(const scene of [0,17,53,59]){
    await revisit(page,scene);
    await page.waitForFunction(()=>globalThis.frameSample().length>=15);
    await page.locator("#picture").focus();
    await page.keyboard.press("ArrowRight");
    console.log("Actual submitted game frames, milliseconds",{scene,...await sampleFrames(page)});
  }
}
