import assert from "node:assert/strict";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { freshJourney } from "../../web/play/gestures-fixture.mjs";
import { by } from "../../web/paytube/rehearsal.mjs";
import { findWashing,reachSink } from "../../web/lastshirt/rehearsal.mjs";
const field=(i,value)=>[i,value];
async function state(page){
  return page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
}
async function tap(page,scene,x,y){
  const [left,top]=await worldPoint(page,scene*960+x,y),v=page.viewportSize();
  assert.ok(left>=0 && left<=v.width && top>=0 && top<=v.height,"The cuff or support is visible on the phone");
  await page.touchscreen.tap(left,top);
}
async function until(page,pair){
  await page.waitForFunction(([i,value])=>JSON.parse(localStorage.getItem("ninth-bell.journey")).lastshirt?.fields[i]===value,
    pair,{timeout:15000});
}
async function firstJoin(page,folder,play){
  by(play,37,812).wait(1.3);
  await mount(page,{...play.save(),browsing:true},37,875);
  await frame(page,folder,"shirt-cuff-at-the-basket");
  await tap(page,37,830,399);await until(page,field(0,1));
  await steadyCamera(page);await tap(page,38,36,422);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX>=38*960+32,undefined,{timeout:19000});
  const save=await state(page);
  assert.ok(save.lastshirt.fields[6]<38*960 && save.actorWorldX>38*960);
  await mount(page,{...save,browsing:true},38,0);
  await frame(page,folder,"wet-shirt-across-the-first-join");
  return freshJourney(save);
}
async function handOver(page,folder,ready,route){
  const play=await freshJourney(ready);const g=by(play,39,92);
  const source=g.play.snapshot().props.find(p=>p.kind===3501);
  const target=g.play.snapshot().props.find(p=>p.kind===3501+route);
  await mount(page,{...g.play.save(),browsing:true},39,110);
  await tap(page,39,source.x,source.y);await tap(page,39,target.x,target.y);
  await until(page,field(2,route));
  const result=await freshJourney(await state(page));
  by(result,39,122).wait(2.1);
  const late=await freshJourney({...result.save(),actorWorldX:56*960+718,feetY:423});
  by(late,56,719);
  await mount(page,{...late.save(),browsing:true},56,733);
  const handle=late.snapshot().props.find(p=>p.kind===3503+route);
  await tap(page,56,handle.x,handle.y);await until(page,field(4,1));
  const spectator=await freshJourney(await state(page));
  by(spectator,56,653);
  await mount(page,{...spectator.save(),browsing:true},56,732);
  await frame(page,folder,route===1?"irene-wearing-the-last-shirt":"wet-parcels-in-the-sleeves");
}
export async function lastShirtPortrait(page,folder){
  const first=await findWashing(1),walk=await firstJoin(page,folder,first);
  by(walk,38,937);
  await mount(page,{...walk.save(),browsing:true},38,1003);
  await tap(page,39,165,411);
  await until(page,field(1,1));
  const sink=await freshJourney(await state(page));reachSink(sink);
  await mount(page,{...sink.save(),browsing:true},39,108);
  await frame(page,folder,"the-collar-and-the-bow");
  const ready=sink.save();
  await handOver(page,folder,ready,1);await handOver(page,folder,ready,2);
}
