import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { watchCatch } from "./mouths-catch-probe.mjs";

const origin=18*960;
async function touch(page,x,y){
  const at=await worldPoint(page,origin+x,y),box=await page.locator("#projection").boundingBox();
  assert.ok(at[0]>box.x && at[0]<box.x+box.width && at[1]>box.y && at[1]<box.y+box.height,
    "The touch must hit the photographed stage "+JSON.stringify({x,y,at,box}));
  await page.touchscreen.tap(...at);
}
async function until(page,condition,label){
  try{await page.waitForFunction(condition,null,{timeout:22000});}
  catch(error){throw new Error(label+" "+JSON.stringify(await page.evaluate(()=>globalThis.mouthsCatch?.())),{cause:error});}
  return page.evaluate(()=>globalThis.mouthsCatch());
}
async function beforeLowerStream(){
  const g=await enter(18);
  g.dock(0,5);g.move(2,445,256);g.move(1,348,256);
  physicalWalk(g.play,origin+522);
  assert.ok(g.item(0).state===2 && !g.item(4).interactive && g.play.wasm.meter(5)===0);
  return {...g.play.save(),browsing:true};
}
async function catchPaper(page,entry){
  await mount(page,entry,18,596);
  const first=await until(page,()=>Boolean(globalThis.mouthsCatch?.()),"The washhouse must be live");
  await touch(page,first.jaw.x,first.jaw.y);
  await until(page,()=>globalThis.mouthsCatch().jaw.state===1,"Mara must grasp the low jaw");
  await touch(page,first.jaw.x,256);
  const moving=await until(page,()=>{
    const s=globalThis.mouthsCatch();return s.under>.5 && s.water>.1 && s.paper.x>386 && s.paper.x<600;
  },"The true lower current must carry the sheet across the race");
  assert.ok(!moving.paper.touch && !moving.read && moving.basket.state===2);
  const caught=await until(page,()=>{
    const s=globalThis.mouthsCatch();return s.paper.state===2 && s.paper.touch && s.stamp;
  },"The floating sheet must arrive on the mesh with a painted readable stamp");
  const [x,y]=caught.stamp.at;
  assert.ok(Math.hypot(x-caught.basket.x,y-caught.basket.y)<Math.hypot(x-caught.paper.x,y-caught.paper.y),
    "This is the ink physically above the closer metal grip "+JSON.stringify(caught));
  return caught;
}
async function takeHandle(page,entry){
  const {basket}=await catchPaper(page,entry);
  await touch(page,basket.x-34,basket.y+9);
  const held=await until(page,()=>globalThis.mouthsCatch()?.basket.state===1,"The exposed handle must lift the skimmer");
  assert.ok(!held.read && held.paper.touch && Math.abs(held.actor-held.basket.x)<64,JSON.stringify(held));
  await touch(page,583,392);
  const lost=await until(page,()=>{
    const s=globalThis.mouthsCatch();return s.basket.state===0 && s.basket.x<300 && s.back===1;
  },"Unseating the catcher must return the evidence through the waste passage");
  assert.ok(!lost.paper.touch && !lost.read);
}
export async function mouthsCatchPortrait(page,folder){
  await watchCatch(page);const entry=await beforeLowerStream();
  await takeHandle(page,entry);
  const caught=await catchPaper(page,entry);
  await frame(page,folder,"the-stamped-oilskin-on-the-mesh");
  await touch(page,...caught.stamp.at);
  const signed=await until(page,()=>globalThis.mouthsCatch()?.read===1,"Touching the visible red ink must read the proof");
  assert.ok(signed.basket.state===2 && !signed.back && Math.abs(signed.actor-signed.paper.x)<64,JSON.stringify(signed));
  await page.reload();
  const opened=await until(page,()=>globalThis.mouthsCatch?.()?.stamp?.read===1,"The signed oilskin must retain its ink on return");
  assert.ok(opened.read && !opened.basket.touch && !opened.paper.touch && opened.basket.state===2 && opened.paper.state===2);
}
