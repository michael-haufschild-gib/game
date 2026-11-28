import assert from "node:assert/strict";
import { revisit } from "./revisit.mjs";

export async function coldConnection(page) {
  const connection=await page.context().newCDPSession(page);
  await connection.send("Network.enable");
  await connection.send("Network.setCacheDisabled",{cacheDisabled:true});
  await connection.send("Network.emulateNetworkConditionsByRule",{matchedNetworkConditions:[{
    urlPattern:"",latency:45,downloadThroughput:1500000,uploadThroughput:500000,
  }]});
  await page.addInitScript(()=>{
    performance.setResourceTimingBufferSize(1800);
    const queue=globalThis.GPUQueue.prototype,submit=queue.submit;
    queue.submit=function(...args) {
      const result=submit.apply(this,args);
      if(!performance.getEntriesByName("theatre-first-frame").length)performance.mark("theatre-first-frame");
      return result;
    };
  });
}

async function inventory(page) {
  return page.evaluate(()=>{
    const at=performance.getEntriesByName("theatre-first-frame")[0].startTime;
    const resources=performance.getEntriesByType("resource").filter(r=>r.startTime<=at);
    const modules=resources.filter(r=>new URL(r.name).pathname.endsWith(".js"));
    return {frameMs:Math.round(at),scripts:modules.length,wasmRequests:resources.filter(r=>new URL(r.name).pathname.endsWith(".wasm")).length,
      shaderRequests:resources.filter(r=>new URL(r.name).pathname.endsWith(".wgsl")).length,
      codeBytes:modules.reduce((a,r)=>a+r.encodedBodySize,0),
      plates:resources.map(r=>new URL(r.name).pathname).filter(p=>p.includes("/assets/plates/"))};
  });
}

export async function coldEntry(page) {
  const start=await inventory(page);
  await revisit(page,63);
  const square=await inventory(page);
  console.log("Cold first submitted game frame, 45 ms latency and 1.5 MB/s", {start,square});
  assert.ok(start.frameMs>0 && start.plates.includes("/web/assets/plates/limbo.webp"));
  assert.ok(square.plates.includes("/web/assets/plates/square.webp"));
  assert.ok(start.scripts<=2 && square.scripts<=2,"the playable route and the arrival art each need one script");
  assert.equal(start.wasmRequests,1,"the first landing shares one actual simulation download");
  assert.equal(square.wasmRequests,1,"the waking square shares one actual simulation download");
  assert.equal(start.shaderRequests+square.shaderRequests,0,"A released stage must carry matching surface and flow programs into either opening");
  assert.ok(!square.plates.includes("/web/assets/plates/limbo.webp"),"resuming in daylight must not load the drowned opening");
}

export async function squareSound(page) {
  await revisit(page,63,320);
  const recordings=new Set();
  page.on("request",req=>{
    const path=new URL(req.url()).pathname;
    if(path.endsWith(".mp3"))recordings.add(path.split("/audio/")[1]);
  });
  await page.locator("#picture").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/boot.mp3")));
  assert.ok(recordings.has("score/square.mp3"),"Ada and Mara should hear the square’s own musicians");
  assert.ok(recordings.has("foley/boot.mp3") && !recordings.has("foley/ice.mp3"),"Mara’s boots should sound on the dry square");
  console.log("Square recordings requested after input", [...recordings]);
}
