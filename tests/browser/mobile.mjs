import assert from "node:assert/strict";
import { join } from "node:path";

export async function listen(page) {
  await page.addInitScript(() => {
    const real=globalThis.AudioNode.prototype.connect;
    globalThis.AudioNode.prototype.connect=function(destination,...rest) {
      const out=real.call(this,destination,...rest);
      if(destination===this.context.destination && !globalThis.measureTheatreAudio){
        const analyser=this.context.createAnalyser(), data=new Float32Array(1024);
        real.call(this,analyser);
        globalThis.measureTheatreAudio=()=>{
          analyser.getFloatTimeDomainData(data);
          return {power:data.reduce((n,x)=>n+x*x,0)/data.length,state:analyser.context.state};
        };
      }
      return out;
    };
  });
}
export async function worldPoint(page,x,y){
  return page.evaluate(async ([px,py])=>{
    const canvas=globalThis.document.querySelector(".projection");
    const box=canvas.getBoundingClientRect(),live=globalThis.paintedCamera;
    if(live && globalThis.document.querySelector("#projection").dataset.renderer==="WebGPU"){
      const scale=box.width/live.width;
      return [box.left+(px-live.x)*scale,box.top+(py-live.y)*scale];
    }
    const {viewport}=await import("./app/engine/viewport.js");
    const saved=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    const view=viewport(canvas,saved?.cameraX ?? 480,saved?.started);
    return [box.left+(px-view.x)*view.scale,box.top+(py-view.y)*view.scale];
  },[x,y]);
}
async function picture(page,folder,name) {
  if(folder)await page.screenshot({path:join(folder,name+".jpg"),type:"jpeg",quality:87});
}
function attached(){
  const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
  return s?.actorWorldX>470 && s.locations[0]?.machine[0]===1;
}
export async function touchOpening(page,folder){
  await picture(page,folder,"portrait-title");
  const prompt=await page.locator("#rope-caption span").boundingBox();
  assert.ok(prompt.x>=8 && prompt.x+prompt.width<=390-8,"the entire cord instruction fits beside the visible rope");
  const cap=await page.locator("#rope-caption").boundingBox();
  await page.touchscreen.tap(cap.x+cap.width/2,cap.y-15);
  await page.waitForFunction(()=>globalThis.document.querySelector("#theatre").dataset.started==="true");
  const pig=await worldPoint(page,325,406);
  await page.touchscreen.tap(...pig);
  const sling=await worldPoint(page,491,286);
  await page.touchscreen.tap(...sling);
  try{await page.waitForFunction(attached,undefined,{timeout:14000});}
  catch(error){
    const player=await page.evaluate(()=>{
      const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
      return {camera:s.cameraX,live:globalThis.paintedCamera,x:s.actorWorldX,rig:s.locations[0]?.machine,
        line:globalThis.document.querySelector("#line").textContent};
    });
    throw new Error(JSON.stringify({pig,sling,player}),{cause:error});
  }
  await picture(page,folder,"portrait-at-work");
  await page.waitForFunction(()=>globalThis.measureTheatreAudio?.().power>0.0000005);
  const live=await page.evaluate(()=>globalThis.measureTheatreAudio());
  await page.locator("#sound").tap();
  await page.waitForFunction(()=>globalThis.measureTheatreAudio?.().state==="suspended");
  assert.equal(await page.locator("#sound").getAttribute("aria-pressed"),"true");
  await page.setViewportSize({width:844,height:390});
  await page.reload();
  await page.waitForFunction(attached);
  await page.waitForFunction(()=>globalThis.document.querySelector("#location").textContent.includes("Drowned Bell"));
  await picture(page,folder,"landscape-restored");
  assert.equal(await page.locator("#sound-label").textContent(),"Sound off");
  console.log("Portrait touch crossed the broken deck and hauled the ballast. Landscape reload retained it and the mute setting.",live);
}
