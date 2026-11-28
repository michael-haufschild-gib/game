import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const start=15*960;
async function equation(page,field,value){
  const saved=await page.waitForFunction(([i,n])=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    return s?.locations.find(r=>r.scene===15)?.machine[i]===n?s:null;
  },[field,value],{timeout:17000});
  return saved.jsonValue();
}
async function touch(page,x,y){
  const pt=await worldPoint(page,start+x,y),view=page.viewportSize();
  assert.ok(pt[0]>0 && pt[0]<view.width && pt[1]>0 && pt[1]<view.height,JSON.stringify({pt,x,y}));
  await page.touchscreen.tap(...pt);
}
async function observeBody(page){
  await page.addInitScript(()=>{
    const read=instance=>{
      if(instance?.exports.actor_get){
        const w=instance.exports;
        globalThis.measuringApron=()=>({actor:w.actor_get(0),feet:w.actor_get(1),v:w.actor_get(2),kind:w.meter(41)});
      }
    };
    for(const name of ["instantiate","instantiateStreaming"]){
      const load=WebAssembly[name];
      if(!load)continue;
      WebAssembly[name]=async function(...args){
        const r=await load.apply(this,args);read(r.instance??r);return r;
      };
    }
  });
}
function attached(r){
  assert.ok(r.pixels>4 && Math.abs(r.x-r.actor)<33 && r.y<r.feet-19 && r.y>r.feet-83,JSON.stringify(r));
}
export async function carryToGlass(page){
  await observeBody(page);
  const g=await enter(15);
  for(const [id,label,kind] of [[6,"SALT",1],[7,"FLOUR",2],[8,"CHAFF",3]]){
    const tag=g.item(id);
    await mount(page,{...g.play.save(),browsing:true},15,tag.x-8);
    await touch(page,tag.x+11,tag.y+1);
    const after=await equation(page,43,kind),row=after.locations.find(r=>r.scene===15);
    assert.equal(row.machine[11],0,"A dry pinch cannot change a separate wet glass.");
    assert.ok(Math.abs(after.actorWorldX-start-tag.x)<48,"Only a real hand at the tag can take the pinch.");
    assert.ok((await page.locator("#line").textContent()).includes(label),"The miller describes the contacted brass.");
    if(kind!==3)continue;
    await sampleWalk(page,after);
  }
}
async function sampleWalk(page,after){
  await mount(page,{...after,browsing:true},15,590);
  const rest=await page.evaluate(async()=>(await import("../tests/browser/bread-race-pocket-probe.mjs")).observeFold(false));
  attached(rest);
  await page.evaluate(async()=>{
    const {observeFold}=await import("../tests/browser/bread-race-pocket-probe.mjs");
    globalThis.walkingFold=observeFold(true).catch(e=>({error:e.message}));
  });
  await touch(page,484,405);
  const walk=await page.evaluate(()=>globalThis.walkingFold);
  assert.ok(!walk.error,walk.error);attached(walk);
  assert.ok(rest.actor-walk.actor>35 && rest.x-walk.x>26 && walk.v < -15,JSON.stringify({rest,walk}));
  const dipped=await equation(page,11,3),row=dipped.locations.find(r=>r.scene===15);
  assert.ok(row.machine[43]===0 && Math.abs(dipped.actorWorldX-start-484)<48,JSON.stringify(row));
  console.log("Mara carried the dry salt from its wrong label to the glass", {rest,walk});
}
