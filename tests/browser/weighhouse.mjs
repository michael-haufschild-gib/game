import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { shot } from "./shades.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";
import { levelEmptyScale } from "../../web/app/circles/04-greed/weighing/rehearsal.mjs";

const carter=j=>j.snapshot().drama.players.find(p=>p.role==="carter");
async function look(page,folder,g,x,object,name){
  physicalWalk(g.play,g.origin+x-58);
  await mount(page,{...g.play.save(),browsing:true},g.scene,x);
  await onStage(page,object);await frame(page,folder,name);
}
async function brassRoad(page,folder){
  const g=await enter(21),j=g.play,first=shot(j);
  g.wait(2.55);
  const moving=shot(j);
  assert.ok(moving.roller.travel>first.roller.travel+4);
  levelEmptyScale(g);
  const put=(id,pan)=>g.move(id,g.item(pan).x,g.item(pan).y+30);
  put(3,0);g.wait(1);put(4,1);g.wait(2);g.proof(5);
  const stopped=shot(j);g.wait(1);assert.deepEqual(shot(j).roller,stopped.roller);
  const r=await page.evaluate(async shots=>(await import("../tests/browser/weighhouse-probe.mjs")).road(shots),
    [first,moving,stopped,{...stopped,without:"people"},{...stopped,without:"recess"}]);
  assert.ok(r.motion>320 && r.porters>950 && r.road>3800 && r.lamp===0,JSON.stringify(r));
  console.log("Brass wheel under changing load, two porters and an untouched house lamp",r);
  await look(page,folder,g,455,"opposite-porters","the-two-shoulders-behind-the-weighhouse");
}
async function bearing(page,folder){
  const g=await enter(23),j=g.play,before=carter(j);
  await look(page,folder,g,699,"ticket-cabinet","the-carters-shoulder-under-the-ticket-cabinet");
  g.move(0,652,405);g.move(1,616,397);g.move(2,301,405);g.wait(2);g.proof(4);
  const free=carter(j);
  const r=await page.evaluate(async people=>(await import("../tests/browser/weighhouse-probe.mjs")).bearer(people),[before,free]);
  assert.ok(r.neck>35 && r.knees>15 && r.farFloor===0 && r.belowBoots===0,JSON.stringify(r));
  console.log("Body takes the cabinet load through the far shoulder and both feet",r);
  await look(page,folder,g,699,"ticket-cabinet","the-wages-hand-after-the-timber-takes");
}
export async function weighhousePortrait(page,folder){
  await tracePaint(page);await brassRoad(page,folder);await bearing(page,folder);
}
