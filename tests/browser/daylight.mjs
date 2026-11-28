import assert from "node:assert/strict";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { enter,physicalWalk,anyId as fitting } from "../../web/app/game/testing/gestures-fixture.mjs";
import { enterFrom,warmKeeper } from "../../web/app/circles/09-treachery/daylight/rehearsal.mjs";
const read=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function touch(page,scene,x,y){
  await steadyCamera(page);
  await page.touchscreen.tap(...await worldPoint(page,scene*960+x,y));
}
async function side(page,site){
  await page.waitForFunction(n=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).daylight?.fields[0]===n,
    site,{timeout:16000});
}
async function wet(page,folder){
  const g=await warmKeeper();
  physicalWalk(g.play,61*960+242);
  await mount(page,{...g.play.save(),browsing:true},61,280);
  await touch(page,61,245,367);await side(page,61);
  const opened=await page.evaluate(read);
  assert.ok(opened.feetY<432);
  enterFrom(g,2500);g.move(fitting(g,2502),478,403);g.wait(4);
  physicalWalk(g.play,61*960+559);
  await mount(page,{...g.play.save(),browsing:true},61,568);
  await frame(page,folder,"wet-proof-under-the-comb");
  await touch(page,61,g.item(fitting(g,2503)).x,g.item(fitting(g,2503)).y);
  await page.getByText("Wet edge of Lucia’s proof in hand.",{exact:true}).waitFor({timeout:16000});
  const hook=g.item(fitting(g,2504));await touch(page,61,hook.x,hook.y);
  await page.waitForFunction(()=>Boolean(JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).daylight?.fields[4]&2),null,{timeout:16000});
  const seated=await page.evaluate(read);
  assert.equal(seated.locations.find(r=>r.scene===61).machine[1],1);
}
async function grey(page,folder){
  const g=await enter(62);g.wait(.2);enterFrom(g,2501);
  physicalWalk(g.play,62*960+465);
  await mount(page,{...g.play.save(),browsing:true},62,466);
  const seen=await page.evaluate(read);assert.ok(seen.daylight.fields[4]&4);
  assert.ok(seen.feetY>459 && seen.daylight.fields[0]===62);
  await frame(page,folder,"first-morning-without-the-voice");
  await touch(page,62,465,398);
  await page.getByText("Somebody once drove that nail in crooked. There is no one at the table to tell.",{exact:true}).waitFor({timeout:16000});
}
function plate(g){
  const {props,daylight,scene,origin,actorX,terrain}=g.play.snapshot();
  return {props,daylight,scene,origin,actorX,terrain};
}
function phase(g,beat){g.wait(((beat-g.play.snapshot().daylight.morning+1)%1)*7.8);}
async function readback(page){
  const g=await warmKeeper();enterFrom(g,2500);phase(g,.04);
  const atRest=plate(g);phase(g,.32);const packing=plate(g);
  g.move(fitting(g,2502),478,403);g.wait(4);const dry=plate(g);
  g.dock(fitting(g,2503),fitting(g,2504));g.move(fitting(g,2502),516,403);g.wait(10);
  const cold=plate(g);
  const p=await enter(62);p.wait(.1);enterFrom(p,2501);physicalWalk(p.play,62*960+440);
  const edge=plate(p);physicalWalk(p.play,62*960+466);
  const proof=await page.evaluate(async states=>(await import("../tests/browser/daylight-probe.mjs")).daylightReadback(states),
    [atRest,packing,dry,cold,edge,plate(p)]);
  assert.ok(proof.card>15&&proof.paper>60&&proof.loss>200&&proof.parallax>80,JSON.stringify(proof));
  assert.ok(proof.wetTip[1]-proof.dryTip[1]>32);
  assert.ok(proof.wrist.every(d=>d<1.5));
  console.log("Keeper, both faces of the glass",proof);
  const wood=await page.evaluate(async room=>(await import("../tests/browser/wood-probe.mjs")).woodLight(room),atRest);
  assert.ok(wood.west[0]>wood.east[0]+3 && wood.east[1]>wood.west[1]+3,
    "Moving the working lamp must reverse the light on each chamfer: "+JSON.stringify(wood));
  assert.ok(wood.west[0]>wood.blocked[0]+3,"Silvio must cut off the light falling on the left bevel: "+JSON.stringify(wood));
  console.log("Working lamp on the two edges of the photographed batten",wood);
}
export async function daylightPortrait(page,folder){await wet(page,folder);await grey(page,folder);await readback(page);}
