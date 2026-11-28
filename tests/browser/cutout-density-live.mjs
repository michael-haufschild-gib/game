import assert from "node:assert/strict";
import { revisit } from "./revisit.mjs";

function observeAllocations(){
  const device=globalThis.GPUDevice.prototype,texture=globalThis.GPUTexture.prototype;
  const queue=globalThis.GPUQueue.prototype;
  const init=device.createTexture,free=texture.destroy,upload=queue.copyExternalImageToTexture;
  const cast="Moving company and machinery",mask="Performers in front of the working scenery";
  const made=[],retired=[],sizes=new WeakMap();
  let selected,sourceWidth,uploadArea=0;
  device.createTexture=function(descriptor){
    const surface=init.call(this,descriptor);
    if(descriptor.label===cast||descriptor.label===mask){
      const record=[descriptor.label===cast?"colour":"depth",surface.width,surface.height];
      sizes.set(surface,record);made.push(record);selected=this;
      if(descriptor.label===cast)sourceWidth=surface.width;
    }
    return surface;
  };
  texture.destroy=function(){
    if(sizes.has(this))retired.push(sizes.get(this));
    return free.call(this);
  };
  queue.copyExternalImageToTexture=function(source,destination,extent){
    if(sizes.get(destination.texture)?.[0]==="depth")uploadArea=extent[0]*extent[1];
    return upload.call(this,source,destination,extent);
  };
  globalThis.stageCutouts=()=>({made,retired,sourceWidth,uploadArea});
  globalThis.releaseCutoutDevice=()=>selected.destroy();
}
export async function densityLifecycle(page){
  await page.addInitScript(observeAllocations);
  await revisit(page,0,385);
  await page.waitForFunction(()=>globalThis.stageCutouts().sourceWidth===1560);
  await page.setViewportSize({width:240,height:720});
  await page.waitForFunction(()=>globalThis.stageCutouts().sourceWidth===960);
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>{
    const stage=globalThis.stageCutouts();
    return stage.sourceWidth===1560 && stage.uploadArea>0 && stage.uploadArea<1560*878;
  });
  const mobileUploadArea=await page.evaluate(()=>globalThis.stageCutouts().uploadArea);
  // A large CSS viewport on a 1x monitor must release the phone-sized backing.
  const desktop=await page.context().newCDPSession(page);
  try {
    await desktop.send("Emulation.setDeviceMetricsOverride",{width:1280,height:720,deviceScaleFactor:1,mobile:false});
    await page.waitForFunction(()=>globalThis.devicePixelRatio===1 && globalThis.stageCutouts().sourceWidth===960);
  } finally {await desktop.detach();}
  const report=await page.evaluate(()=>globalThis.stageCutouts());
  for(const layer of ["colour","depth"]){
    assert.ok(report.retired.some(([type,w])=>type===layer&&w===1560));
    assert.ok(report.retired.some(([type,w])=>type===layer&&w===960));
  }
  await page.evaluate(()=>globalThis.releaseCutoutDevice());
  await page.waitForFunction(()=>globalThis.document.querySelector("#projection").dataset.renderer==="Canvas 2D");
  assert.equal(await page.locator("#theatre").getAttribute("data-started"),"true");
  return {...report,mobileUploadArea};
}
