import assert from "node:assert/strict";
import { hearLift } from "../../web/app/audio/acoustics/pipe-rehearsal.mjs";
import { lipResonance } from "../../web/app/audio/acoustics/pipe-bus.js";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

// Observe the production outlet graph. A sample scheduled by an ordinary
// footstep or unspatialized contact cannot satisfy this check. Web Audio reports
// a lowpass Q in decibels, so the lip is recognised by its production resonance.
// Scheduled gain, pan and cutoff only reach an AudioParam's value once the audio
// thread renders them, so each lip is read, in start order, after it has played.
function observeLips(lipQ){
  const graph=new WeakMap(),sources=globalThis.AudioBufferSourceNode.prototype;
  const node=globalThis.AudioNode.prototype,connect=node.connect,start=sources.start;
  const playing=[];
  // Every lip that starts is counted at once, even in a suspended (muted)
  // context; its gain, pan and cutoff are read once it has played.
  globalThis.lipStarts=[];
  globalThis.lipsStarted=0;
  node.connect=function(target,...rest){
    if(!graph.has(this))graph.set(this,target);
    return connect.call(this,target,...rest);
  };
  function heard(){
    while(playing.length && playing[0].audio.currentTime>=playing[0].at+.01)globalThis.lipStarts.push(playing.shift().read());
    if(playing.length)globalThis.setTimeout(heard,4);
  }
  sources.start=function(...args){
    const filter=graph.get(this),amp=graph.get(filter),panner=graph.get(amp);
    const actual=start.apply(this,args);
    if(filter?.type==="lowpass" && Math.abs(filter.Q.value-lipQ)<.0001 && panner?.pan){
      globalThis.lipsStarted++;
      const read=()=>({pan:panner.pan.value,hz:filter.frequency.value,gain:amp.gain.value});
      if(playing.push({audio:this.context,at:this.context.currentTime,read})===1)globalThis.setTimeout(heard,4);
    }
    return actual;
  };
}
async function silentRoll(page,trial,before){
  await page.locator("#sound").tap();
  assert.equal(await page.locator("#sound").getAttribute("aria-pressed"),"true");
  await page.touchscreen.tap(...await worldPoint(page,10*960+trial.alto.x,trial.alto.y));
  await page.waitForFunction(()=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    return s.drama.chorus.cards.some(([site,reed])=>site===10 && reed===2);
  },undefined,{timeout:17000});
  assert.equal(await page.evaluate(()=>globalThis.lipsStarted),before,"no lip may start while the house is muted");
  const save=await page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
  await mount(page,{...save,browsing:true},10,143);
  await page.locator("#sound").tap();
  // A full one-second focus interval is longer than any arrival in this bore.
  await page.evaluate(()=>new Promise(resolve=>globalThis.setTimeout(resolve,1000)));
  assert.equal(await page.evaluate(()=>globalThis.lipsStarted),0,"restoring sound must not replay the muted arrival");
}
export async function pipeListenerPortrait(page){
  const trial=await hearLift();
  await page.addInitScript(observeLips,lipResonance);
  await mount(page,{...trial.save,browsing:true},10,123);
  const press=async()=>page.touchscreen.tap(...await worldPoint(page,10*960+trial.key.x,trial.key.y));
  await press();
  await page.waitForFunction(()=>globalThis.lipStarts.length>=2,undefined,{timeout:17000});
  const live=await page.evaluate(()=>globalThis.lipStarts);
  assert.equal(live.length,2,JSON.stringify(live));
  assert.ok(live.every(p=>p.gain>0 && p.hz>500) && live[1].pan>live[0].pan+.25,JSON.stringify(live));
  await silentRoll(page,trial,live.length);
  const results=await page.evaluate(async data=>(await import("../tests/browser/pipe-listener-probe.mjs")).listenAtLips(data),
    {notes:trial.notes,near:trial.near,far:trial.far,steps:trial.steps});
  assert.ok(results.close.body>.001 && results.close.body>results.distant.body*3,JSON.stringify(results));
  assert.ok(results.publicAtBell.body>results.distant.body*2.4 && results.publicAtCup.body>results.publicAtBell.body*.37,JSON.stringify(results));
  assert.ok(results.walking.late<results.close.late*.90 && results.walking.late>results.distant.late*1.5,JSON.stringify(results));
  console.log("Mara's two receiving lips, with the same tenor folded to one phone speaker", {live,...results});
}
