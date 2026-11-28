import assert from "node:assert/strict";
import { ask,blindEast,blindWest,highDesk,waitFor } from "../../web/app/circles/05-wrath/acoustics/rehearsal.mjs";
import { mount,frame } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

function withCall(g){
  ask(g,2206,"officer");
  const j=g.play,s=()=>j.acoustics.snapshot(g.scene);
  waitFor(j,()=>s()?.role==="officer"&&s().pulse>.72,"his low call could not move the attached skin");
  return s();
}
function listenToStarts(){
  const sourceURLs=new WeakMap(),decoded=new WeakMap(),starts=[];
  const base=globalThis.BaseAudioContext.prototype,source=globalThis.AudioBufferSourceNode.prototype;
  const array=Response.prototype.arrayBuffer,decode=base.decodeAudioData;
  Response.prototype.arrayBuffer=async function(){
    const value=await array.call(this);if(this.url.includes("/audio/acoustics/"))sourceURLs.set(value,this.url);
    return value;
  };
  base.decodeAudioData=function(input,...args){
    const pending=decode.call(this,input,...args),url=sourceURLs.get(input);
    if(url)pending.then(buffer=>decoded.set(buffer,url));
    return pending;
  };
  const start=source.start;
  source.start=function(...args){
    const out=start.apply(this,args),url=decoded.get(this.buffer);
    if(url)starts.push({url,offset:args[1]??0,context:this.context.state});
    return out;
  };
  globalThis.livePetitionVoices=starts;
}
function watchReeds(){
  const c=globalThis.CanvasRenderingContext2D.prototype,curve=c.quadraticCurveTo;
  globalThis.liveVellum=0;
  c.quadraticCurveTo=function(a,b,x,y){
    const lift=-2.6-y;
    if(a===1&&x===9&&Math.abs(b+4+.42*lift)<1e-5)globalThis.liveVellum=Math.max(globalThis.liveVellum,lift);
    return curve.call(this,a,b,x,y);
  };
}
async function workInSilence(page,journey){
  await page.locator("#sound").tap();
  await mount(page,{...journey.save(),browsing:true},31,33);
  assert.equal(await page.locator("#sound").getAttribute("aria-pressed"),"true");
  await page.touchscreen.tap(...await worldPoint(page,31*960+16,370));
  await page.waitForFunction(()=>{
    const views=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).hearing.fields[14];
    return (views&8)&&globalThis.liveVellum>.21;
  });
  assert.equal(await page.evaluate(()=>globalThis.livePetitionVoices.length),0);
}
export async function hearingVoicesPortrait(page,folder){
  const g=await highDesk(),j=g.play,save=j.save();
  const open=withCall(g);blindWest(g);const west=withCall(g);
  const low=blindEast(j),east=withCall(low);
  await page.addInitScript(listenToStarts);await page.addInitScript(watchReeds);
  await mount(page,{...save,browsing:true},30,797);
  await page.touchscreen.tap(...await worldPoint(page,30*960+783,310));
  await page.waitForFunction(()=>globalThis.livePetitionVoices.some(v=>v.url.endsWith("/remi.mp3"))&&globalThis.liveVellum>3.5);
  await frame(page,folder,"remi-calling-through-the-brass");
  await page.waitForFunction(()=>globalThis.livePetitionVoices.some(v=>v.url.endsWith("/officer.mp3")));
  const actual=await page.evaluate(()=>globalThis.livePetitionVoices);
  assert.ok(actual.every(v=>v.context==="running"&&v.offset<1));
  await workInSilence(page,j);
  const out=await page.evaluate(async cases=>(await import("../tests/browser/hearing-voices-probe.mjs")).projected(cases),[open,west,east]);
  assert.ok(out.free[0].rms>out.blocked[0].rms*2&&out.free[0].edge>out.blocked[0].edge*1.06,JSON.stringify(out));
  assert.ok(out.nearby[0].rms+out.nearby[1].rms>(out.distant[0].rms+out.distant[1].rms)*1.15);
  assert.ok(out.left[0].rms>out.left[1].rms*1.5&&out.right[1].rms>out.right[0].rms*1.5);
  assert.ok(out.westPixels>14&&out.eastPixels>14);
  console.log("Two recorded people answered a touch; one hood dulled the same recording and the other skin lifted.",out);
}
