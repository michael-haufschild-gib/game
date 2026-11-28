import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { watchScale } from "./bread-race-scale-probe.mjs";

async function touch(page,x,y){
  const pos=await worldPoint(page,15*960+x,y),box=await page.locator("#projection").boundingBox();
  assert.ok(pos[0]>box.x && pos[0]<box.x+box.width && pos[1]>box.y && pos[1]<box.y+box.height,JSON.stringify(pos));
  await page.touchscreen.tap(...pos);
}
async function until(page,condition,name){
  try{await page.waitForFunction(condition,null,{timeout:20000});}
  catch(error){throw new Error(name+" "+JSON.stringify(await page.evaluate(()=>globalThis.millScale?.())),{cause:error});}
  return page.evaluate(()=>globalThis.millScale());
}
async function readBare(page,g){
  physicalWalk(g.play,15*960+576);
  await mount(page,{...g.play.save(),browsing:true},15,587);
  await until(page,()=>globalThis.millScale?.()?.foot===299,"The bare balance is at its upper stop");
  await touch(page,595.8,320.6);
  const bare=await until(page,()=>globalThis.millScale()?.line.includes("Moving water holds up the cork"),
    "The original exposed chalk must take Mara to the miller's weighing post");
  assert.ok(Math.abs(bare.actor-613.6)<32 && bare.pocket===0 && bare.gate!==1,JSON.stringify(bare));
}
async function readLoaded(page,g,folder){
  g.dock(1,12);g.dock(2,1);g.move(5,620,392);g.wait(10);
  physicalWalk(g.play,15*960+574);
  await mount(page,{...g.play.save(),browsing:true},15,585);
  const hung=await until(page,()=>Math.abs((globalThis.millScale?.()?.foot??0)-320.6)<.8,"Flour settles to the cut");
  assert.ok(hung.tag[0]===578 && Math.abs(hung.tag[1]-317.6)<.8,JSON.stringify(hung));
  await touch(page,595.8,320.6);
  await until(page,()=>globalThis.millScale()?.pocket===1,"The hanging SALT label covers this part of the chalk");
  await touch(page,614.1,320.6);
  const read=await until(page,()=>globalThis.millScale()?.line.includes("heel and the old baker’s cut meet"),
    "The exposed chalk beyond the label still belongs to the balance");
  assert.ok(read.pocket===1 && read.fine===2 && read.gate!==1,JSON.stringify(read));
  await frame(page,folder,"the-mark-beside-the-false-lettering");
  await touch(page,read.basket[0]-22,read.basket[1]-6);
  const released=await until(page,()=>globalThis.millScale()?.readings.some(([,mass])=>mass>.06 && mass<.40),
    "The outboard wicker rim must lift the full basket and unload its spring");
  assert.ok(released.readings.some(([y,mass])=>mass>.06 && mass<.40 && Math.abs(y-299-36*mass)<1),
    "The brass tongue must follow the native return under a lifted basket "+JSON.stringify(released));
}
async function gateAndTag(page,g){
  g.move(5,620,325);g.wait(9);
  await mount(page,{...g.play.save(),browsing:true},15,599);
  const ready=await until(page,()=>globalThis.millScale?.()?.foot>299,"The running race lifts the cork");
  // This is the right stroke of the actual brass label, inside the phone
  // halo of the metal gate. A second touch a little farther east hits iron.
  await touch(page,ready.tag[0]+28,ready.tag[1]+3);
  await until(page,()=>globalThis.millScale()?.pocket===1,"The name printed beside the gate must stay on the sack");
  await touch(page,620,325);
  const held=await until(page,()=>globalThis.millScale()?.gate===1,"The exposed wheel cap must take Mara's hand");
  assert.equal(held.pocket,1);
}
export async function checkBalanceMarks(page,folder){
  await page.addInitScript(watchScale);
  const g=await enter(15);
  await readBare(page,g);await readLoaded(page,g,folder);await gateAndTag(page,g);
}
