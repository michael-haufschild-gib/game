import assert from "node:assert/strict";
import { hearTheCourt } from "../../web/app/circles/03-gluttony/rain-gallery/listening.mjs";
import { mount } from "./checkpoint-stage.mjs";

function traceGallery(){
  const edges=new WeakMap(),wet=new WeakSet();
  const audio=globalThis.AudioNode.prototype,pickup=globalThis.AudioBufferSourceNode.prototype;
  const connect=audio.connect,start=pickup.start,stop=pickup.stop;
  globalThis.courtyardSources={made:0,stopped:0};
  audio.connect=function(target,...rest){
    if(target instanceof globalThis.AudioNode){
      const list=edges.get(this)??[];list.push(target);edges.set(this,list);
    }
    return connect.call(this,target,...rest);
  };
  pickup.start=function(...args){
    const envelope=edges.get(this)?.[0],feed=edges.get(envelope)?.[0],mouths=edges.get(feed);
    if(mouths?.length===4 && mouths.every(node=>node instanceof globalThis.DelayNode)){
      wet.add(this);globalThis.courtyardSources.made++;
    }
    return start.apply(this,args);
  };
  pickup.stop=function(when=0){
    if(wet.has(this)&&when<=this.context.currentTime+.02)globalThis.courtyardSources.stopped++;
    return stop.call(this,when);
  };
}

export async function rainGallerySound(page){
  const trial=await hearTheCourt();
  const levels=await page.evaluate(async ears=>(await import("../tests/browser/rain-gallery-sound-probe.mjs")).courtToPhone(ears),
    {open:trial.open,stone:trial.stone,copper:trial.copper});
  assert.ok(levels.open>.0015 && levels.open>levels.stone*1.13 && levels.stone>levels.copper*2.5,JSON.stringify(levels));
  assert.ok(levels.floor>.0009 && levels.repeat.every(n=>n<.25),JSON.stringify(levels));
  await page.addInitScript(traceGallery);
  await mount(page,{...trial.saved,browsing:true},14,705);
  const control=page.locator("#sound");
  if((await control.getAttribute("aria-pressed"))!=="true")await control.tap();
  await control.tap();
  await page.waitForFunction(()=>globalThis.courtyardSources.made>0,undefined,{timeout:6000});
  await control.tap();
  const off=await page.evaluate(()=>({...globalThis.courtyardSources}));
  assert.ok(off.stopped>0);
  await page.evaluate(()=>new Promise(resolve=>globalThis.setTimeout(resolve,2500)));
  assert.equal(await page.evaluate(()=>globalThis.courtyardSources.made),off.made);
  console.log("One courtyard through four arches on a mono phone, beside a pier and under the range",levels);
  return levels;
}
