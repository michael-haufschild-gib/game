import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { warmKeeper } from "../../web/app/circles/09-treachery/daylight/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { retainDevice } from "./recovery.mjs";
import { worldPoint } from "./mobile.mjs";
import { beforeProjection } from "./cold-hearth-foyer.mjs";

const origin=56*960;
async function bringBack(record) {
  const play=await freshJourney(record);
  physicalWalk(play,origin+314);
  return {save:{...play.save(),browsing:true},cold:play.snapshot().kitchenExtinguished};
}
async function photograph(page,box) {
  const [l,t,r,b]=box;
  const [lx,ty]=await worldPoint(page,origin+l,t);
  const [rx,by]=await worldPoint(page,origin+r,b);
  const x=Math.floor(lx),y=Math.floor(ty),width=Math.ceil(rx)-x,height=Math.ceil(by)-y;
  const shot=await page.screenshot({type:"png",clip:{x,y,width,height}});
  return page.evaluate(async png=>(await import("../tests/browser/cold-hearth-probe.mjs")).photograph(png),
    shot.toString("base64"));
}
async function recover(page) {
  await page.evaluate(()=>globalThis.loseTheatreDevice());
  await page.waitForFunction(()=>globalThis.document.querySelector("#projection").dataset.renderer==="Canvas 2D");
  await page.evaluate(()=>new Promise(resolve=>globalThis.requestAnimationFrame(()=>globalThis.requestAnimationFrame(resolve))));
}
async function cards(page,checkpoint,name,folder) {
  await mount(page,checkpoint,56,200);
  await steadyCamera(page);
  const scores=async()=>({range:await photograph(page,[147,268,183,279]),
    ice:await photograph(page,[148,478,181,505])});
  const gpu=await scores();
  await frame(page,folder,name);
  await recover(page);
  return {gpu,canvas:await scores()};
}
async function commit(page,g) {
  physicalWalk(g.play,g.origin+324);
  await mount(page,{...g.play.save(),browsing:true},61,419);
  for(const id of [1,4]){
    const p=g.item(id),where=await worldPoint(page,g.origin+p.x,p.y);
    await page.touchscreen.tap(...where);
  }
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey"))
    .locations.find(r=>r.scene===61)?.machine[5]===1,undefined,{timeout:24000});
  return page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
}
export async function coldHearthPortrait(page,folder) {
  await retainDevice(page);
  const g=await warmKeeper();g.move(0,589,284);g.wait(7);
  const before=await bringBack(g.play.save());
  assert.equal(before.cold,false,"a lamp already hanging at the press can still sustain the kitchen");
  const warm=await cards(page,before.save,"the-range-before-mara-lets-it-go",folder);
  const after=await bringBack(await commit(page,g));
  assert.equal(after.cold,true,"a hand-seated proof and the released keeper must survive the return walk");
  const cold=await cards(page,after.save,"the-same-stool-at-the-cold-range",folder);
  for(const mode of ["gpu","canvas"]){
    assert.ok(warm[mode].range.warm-cold[mode].range.warm>14,JSON.stringify({mode,warm,cold}));
    assert.ok(warm[mode].ice.warm-cold[mode].ice.warm>4,JSON.stringify({mode,warm,cold}));
  }
  const proof=await page.evaluate(async()=>(await import("../tests/browser/cold-hearth-probe.mjs")).kitchenPaperProof());
  assert.ok(proof.warm && proof.cached && proof.neighbour && proof.west && proof.east);
  assert.ok(proof.changed>4200 && proof.outside===0 && proof.shelves>.69,JSON.stringify(proof));
  const history=await enter(62);
  assert.ok((await bringBack(history.play.save())).cold,"a past release survives a return from a v1 passage");
  const foyer=await beforeProjection(page,before.save,after.save);
  console.log("Room 56, its pre-engine arrival, range and reflection before and after the keeper",{warm,cold,proof,foyer});
}
