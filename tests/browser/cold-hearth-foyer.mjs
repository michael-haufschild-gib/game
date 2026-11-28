import assert from "node:assert/strict";

const armed="hold-winter-engine";
const installed=new WeakSet();
async function install(page){
  if(installed.has(page))return;
  await page.addInitScript(key=>{
    if(!sessionStorage.getItem(key))return;
    sessionStorage.removeItem(key);
    const native=globalThis.fetch,engine=new URL("game.wasm",globalThis.document.baseURI).href;
    let release;
    const opened=new Promise(done=>{release=done;});
    const gate={arrived:false,release};
    globalThis.winterEngine=gate;
    globalThis.fetch=function(input,...rest){
      const url=new URL(input instanceof Request?input.url:input,globalThis.document.baseURI);
      const flight=native.call(this,input,...rest);
      if(url.href!==engine)return flight;
      globalThis.fetch=native;
      return flight.then(async response=>{
        gate.arrived=true;gate.status=response.status;
        await opened;
        return response;
      });
    };
  },armed);
  installed.add(page);
}
async function beforeEngine(page,save){
  await page.evaluate(([key,record])=>{
    sessionStorage.setItem("public-stage-checkpoint",JSON.stringify(record));
    sessionStorage.setItem(key,"1");
  },[armed,save]);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>globalThis.winterEngine?.arrived);
  assert.equal(await page.evaluate(()=>globalThis.winterEngine.status),200);
  const poster=page.locator("#picture > canvas.winter-print");
  await poster.waitFor({state:"visible"});
  await page.evaluate(()=>new Promise(done=>globalThis.requestAnimationFrame(()=>globalThis.requestAnimationFrame(done))));
  return poster.evaluate(async canvas=>(await import("../tests/browser/cold-hearth-probe.mjs")).foyerExposure(canvas));
}
async function coldEntry(page,save) {
  let score;
  try{
    const sample=await beforeEngine(page,save);
    const {clip,screen}=sample;
    assert.deepEqual([sample.arrived,sample.started,sample.ready,sample.projected,sample.fit],["return","false",false,0,"cover"]);
    assert.ok(clip.width>1 && clip.height>1 && sample.left>=screen.left && sample.top>=screen.top
      && sample.right<=screen.right && sample.bottom<=screen.bottom,"The range must be inside the visible poster: "+JSON.stringify(sample));
    const shot=await page.screenshot({type:"png",clip,scale:"css"});
    score=await page.evaluate(async png=>(await import("../tests/browser/cold-hearth-probe.mjs")).photograph(png),shot.toString("base64"));
    assert.deepEqual([score.width,score.height],[clip.width,clip.height]);
  }finally{
    if(!page.isClosed())await page.evaluate(()=>globalThis.winterEngine?.release());
  }
  await page.waitForFunction(()=>globalThis.document.querySelector("#theatre").dataset.started==="true" && !globalThis.document.querySelector(".winter-print"));
  return score;
}
export async function beforeProjection(page,warm,cold) {
  const original=page.viewportSize();
  await install(page);
  await page.setViewportSize({width:1100,height:620});
  try{
    const lit=await coldEntry(page,warm),dark=await coldEntry(page,cold);
    assert.ok(lit.warm>16 && dark.warm<lit.warm*.38,
      "A returning spectator must not see a working amber range while the Wasm is still in transit: "+JSON.stringify({lit,dark}));
    return {lit,dark};
  }finally{await page.setViewportSize(original);}
}
