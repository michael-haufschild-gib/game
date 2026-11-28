import assert from "node:assert/strict";
import { launch,mark,perform } from "../../web/app/circles/05-wrath/jettyvoices/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { listen,worldPoint } from "./mobile.mjs";
import { sweep } from "./carry-look.mjs";
import { freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
const x0=34*960;
function recorder(){
  const files=new WeakMap(),takes=new WeakMap(),events=[];
  const base=globalThis.BaseAudioContext.prototype,source=globalThis.AudioBufferSourceNode.prototype;
  const array=Response.prototype.arrayBuffer,decode=base.decodeAudioData,start=source.start;
  Response.prototype.arrayBuffer=async function(){
    const a=await array.call(this);files.set(a,this.url);return a;
  };
  base.decodeAudioData=function(a,...args){
    const p=decode.call(this,a,...args),path=files.get(a);
    if(path)p.then(b=>takes.set(b,path));return p;
  };
  source.start=function(...args){
    const v=start.apply(this,args),clip=takes.get(this.buffer);
    if(clip)events.push({clip,at:args[1]??0,time:this.context.currentTime});
    return v;
  };
  globalThis.riverTakes=events;
}
async function breathWhileMuted(page){
  await page.locator("#sound").tap();
  await page.waitForFunction(()=>globalThis.measureTheatreAudio?.().state==="suspended");
  const before=await page.evaluate(()=>globalThis.riverTakes.length);
  await page.waitForFunction(()=>{
    const j=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return j.jettyvoices.beat===2&&j.jettyvoices.age>4.4;
  });
  assert.equal(await page.evaluate(()=>globalThis.riverTakes.length),before);
  await page.locator("#sound").tap();
}
async function strike(page,g,phase){
  const hand=mark(g,phase);
  const point=await worldPoint(page,x0+hand.x,hand.y);
  await page.touchscreen.tap(...point);
  try{
    await page.waitForFunction(p=>JSON.parse(localStorage.getItem("ninth-bell.journey")).drama.scenes
      .some(r=>r.scene===34&&r.choices.length===p),phase+1,{timeout:20000});
  }catch(error){
    const contact=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
      return {x:s.actorWorldX,c:s.cameraX,body:s.posture,caption:globalThis.document.querySelector("#line")?.textContent};});
    throw new Error(JSON.stringify({phase,hand,point,contact}),{cause:error});
  }
}
async function imageAndSound(page,g){
  const j=g.play;
  g.wait(.5);
  const song=j.snapshot().jettySong;
  assert.ok(song.notes.some(n=>n.role==="neri"));
  perform(g,2);g.wait(.24);
  const ring=j.snapshot().jettySong;
  const sound=await page.evaluate(async data=>(await import("../tests/browser/jetty-audio-probe.mjs")).readJetty(data),{s:song,ring});
  assert.ok(sound.left[1]>sound.left[0]*1.3&&sound.right[0]>sound.right[1]*1.3,JSON.stringify(sound));
  assert.ok(sound.right[0]>sound.far[0]*1.9&&sound.far[0]>.00008,JSON.stringify(sound));
  assert.ok(sound.ringPixels>120&&sound.farMouthPixels.every(n=>n>20),JSON.stringify(sound));
  assert.ok(sound.scale.every((hz,i)=>Math.abs(hz-[220,261.626,246.942][i])<4),JSON.stringify(sound.scale));
  assert.deepEqual(sound.retirement,{abandoned:0,starts:[.73],stoppedAfter:0,disconnected:1});
  return sound;
}
export async function jettyPortrait(page,folder){
  const g=await launch(),j=g.play;
  await listen(page);await page.addInitScript(recorder);
  const hand=mark(g,1);
  await mount(page,{...j.save(),browsing:true},34,hand.x);
  await strike(page,g,1);
  await page.waitForFunction(()=>globalThis.riverTakes.some(e=>e.clip.endsWith("/spoon.mp3")));
  await page.waitForFunction(()=>globalThis.riverTakes.some(e=>e.clip.endsWith("/neri.mp3")));
  await page.waitForFunction(()=>globalThis.riverTakes.some(e=>e.clip.endsWith("/ada.mp3")));
  await frame(page,folder,"the-boatmans-answer-at-the-gunwale");
  await breathWhileMuted(page);
  perform(g,1);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  const back={play:await freshJourney(saved)},ada=mark(back,2);
  await mount(page,{...saved,browsing:true},34,ada.x);
  await strike(page,back,2);
  await page.waitForFunction(()=>globalThis.riverTakes.some(e=>e.clip.endsWith("/tongue.mp3")));
  const starts=await page.evaluate(()=>globalThis.riverTakes);
  const bell=starts.filter(e=>e.clip.endsWith("/tongue.mp3"));
  assert.equal(bell.length,1);
  assert.ok(!starts.some(e=>e.clip.endsWith("/spoon.mp3")));
  await frame(page,folder,"the-two-banks-under-the-city-bell");
  await sweep(page,331,245,83);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).cameraX>35*960);
  await frame(page,folder,"the-tongue-in-the-first-city-gate");
  console.log("Spoon and answer, one city toll, retained silence and the distance between the singers.",
    {bellOffset:bell[0].at,...await imageAndSound(page,g)});
}
