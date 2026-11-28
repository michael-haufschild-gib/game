import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { stagePoint } from "../../web/app/circles/07-violence/plaster-hands/registration.js";
import { plasterGrip } from "../../web/app/circles/07-violence/plaster-hands/contact.js";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { watchHands } from "./plaster-hands-stage-probe.mjs";

const scene=43,origin=scene*960;
async function tap(page,[x,y]){
  const xy=await worldPoint(page,origin+x,y),r=await page.locator("#projection").boundingBox();
  assert.ok(xy[0]>r.x && xy[0]<r.x+r.width && xy[1]>r.y && xy[1]<r.y+r.height,
    "The photographed fitting must be on the phone "+JSON.stringify({x,y,xy,r}));
  await page.touchscreen.tap(...xy);
}
async function until(page,fn,name,arg=null){
  try{await page.waitForFunction(fn,arg,{timeout:20000});}
  catch(error){throw new Error(name+" "+JSON.stringify(await page.evaluate(()=>globalThis.plasterRead?.())),{cause:error});}
  return page.evaluate(()=>globalThis.plasterRead());
}
const photographed=page=>until(page,()=>globalThis.plasterRead?.()?.shoots===3,"Three unique original photos must reach the cast plane");
async function witnesses(page,g){
  physicalWalk(g.play,origin+454);
  await mount(page,{...g.play.save(),browsing:true},scene,505);
  let snapshot=await photographed(page);
  for(const [id,pixel,words] of [[6,[64,182],"weave at his cuff"],[7,[58,52],"parrot’s claw"],[8,[181,54],"crooked forefinger reaches"]]){
    const p=snapshot.props[id],wrist=plasterGrip(scene,p);
    await tap(page,stagePoint(p,pixel));
    snapshot=await until(page,line=>globalThis.plasterRead()?.line.includes(line),"Wrong witness at "+id,words);
    assert.ok(Math.abs(snapshot.actor-wrist.x)<37 && !snapshot.found && !snapshot.props[3].interactive,JSON.stringify(snapshot));
  }
}
async function lightAndIron(page,g,folder){
  g.move(1,438,360);g.dock(0,5);g.wait(3);physicalWalk(g.play,origin+367);
  await mount(page,{...g.play.save(),browsing:true},scene,409);
  const before=await photographed(page),grip=plasterGrip(scene,before.props[2]);
  assert.ok(!before.props[3].interactive && before.ray[0]>660);
  await tap(page,[grip.x,grip.y]);
  await until(page,()=>globalThis.plasterRead()?.props[2].state===1,"Mara must take the brass lamp by the iron loop");
  await tap(page,[401,374]);
  const after=await until(page,()=>{
    const s=globalThis.plasterRead(),record=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    const saved=record?.locations.find(r=>r.scene===43)?.machine;
    return s?.props[3].interactive && s.props[2].state===0 && Math.abs(saved?.[2]-401)<1.5;
  },"The third shadow must reach the brake after Mara parks and releases the lamp");
  assert.ok(before.ray[0]-after.ray[0]>20 && Math.abs(after.ray[1]-308)<6);
  const restored=await page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
  await mount(page,{...restored,browsing:true},scene,575);
  const loaded=await photographed(page);
  assert.ok(loaded.props[3].interactive && !loaded.found,"A ready but unread contact must survive the reopened house");
  await frame(page,folder,"three-plaster-hands-on-the-wooden-arms");
  await tap(page,[loaded.props[3].x,loaded.props[3].y]);
  await until(page,()=>globalThis.plasterRead()?.found===1,"Mara must take the true missing brake");
  await page.reload();
  await until(page,()=>globalThis.plasterRead?.()?.found===1,"The found brake and registered shadow must survive a cold reopen");
  return [before,after];
}
export async function plasterHandsPortrait(page,folder){
  await watchHands(page);
  const g=await enter(scene);await witnesses(page,g);
  const poses=await lightAndIron(page,g,folder);
  const readings=await page.evaluate(async states=>
    (await import("../tests/browser/plaster-hands-probe.mjs")).handsOnMuslin(states),poses);
  for(const row of readings)for(const hand of row){
    assert.ok(hand.body>60 && hand.ink/hand.body>.9,JSON.stringify(hand));
    assert.ok(hand.holes>30 && hand.clear/hand.holes>.85,JSON.stringify(hand));
    if(hand.tip)assert.ok(hand.tip.miss<.001 && hand.tip.near<2 && hand.tip.outside<18,JSON.stringify(hand.tip));
  }
  console.log("The three casts on the left and right lamp marks",JSON.stringify(readings));
}
