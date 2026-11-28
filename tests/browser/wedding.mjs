import assert from "node:assert/strict";
import { enter,freshJourney,Gestures,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { becket } from "../../web/app/circles/02-lust/apparatus/wedding-horns.js";
import { lead,windowX,windowY } from "../../web/app/circles/02-lust/wedding-window/gesture.js";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { readWeddingWindow } from "./wedding-window.mjs";

function room(j){
  const {props,windwalk,scene,focusId,heldId,complete}=j.snapshot();
  return {props,windwalk,scene,focusId,heldId,complete,time:0,reducedMotion:true};
}
async function clothOnPhone(page,held,low){
  const g=new Gestures(held,11);
  g.dock(2,5);g.inspect(1);g.move(0,373,298);g.wait(3);
  const fabric=g.item(3);
  assert.ok(fabric.interactive);
  const raised=room(held),atWindow=await freshJourney(held.save());
  await mount(page,{...held.save(),browsing:true},11,595);
  await page.evaluate(async()=>{await (await import("./app/cast/shades/paper.js")).loadShade("the-woman-at-the-window");});
  const [glassX,glassY]=await worldPoint(page,g.origin+windowX+lead,windowY-18);
  assert.ok(glassX>15 && glassX<375 && glassY>15 && glassY<829,"The reflecting lead must share the portrait with the peg");
  await frame(page,process.env.NINTH_BELL_EVIDENCE,"her-lace-at-the-wedding-window");
  const hem=await worldPoint(page,g.origin+fabric.x-18,fabric.y+7);
  await page.touchscreen.tap(...hem);
  await page.getByText(/ink has soaked through/u).waitFor({timeout:18000});
  const saved=await page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
  const reopened=await freshJourney(saved);
  assert.equal(reopened.trail.supportScene,11);
  assert.equal(reopened.snapshot().props[3].visible,false);
  const reading=await readWeddingWindow(page,low,raised,room(atWindow),room(reopened));
  console.log("Wedding window, lace on either side of the lead",reading);
  await frame(page,process.env.NINTH_BELL_EVIDENCE,"the-brides-window");
}

export async function weddingPortrait(page){
  const g=await enter(11),j=g.play;
  g.wait(3);
  const tight=room(j);
  const reef=g.play.snapshot().props.find(p=>p.kind===1600);
  g.move(reef.id,112,343);g.wait(3);
  const slack=room(j);
  g.move(0,373,335);g.wait(3);
  physicalWalk(j,11*960+491);
  const aligned=room(j);
  await mount(page,{...j.save(),browsing:true},11,504);
  const [bx,by]=becket(aligned.props)[3];
  const at=await worldPoint(page,11*960+bx,by);
  assert.ok(at[0]>8&&at[0]<382&&at[1]>8&&at[1]<836);
  await page.touchscreen.tap(...at);
  await page.getByText(/Both platforms stay level with the sill/u).waitFor({timeout:14000});
  const record=await page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
  const held=await freshJourney(record),lashed=room(held);
  assert.equal(lashed.props[1].state,2);
  const pixels=await page.evaluate(async poses=>(await import("../tests/browser/wedding-probe.mjs")).compareWedding(poses),
    [tight,slack,aligned,lashed]);
  for(const [part,count] of Object.entries(pixels))assert.ok(count>6,part+" changed only "+count+" pixels");
  await clothOnPhone(page,held,slack);
  console.log("Phone touch caught the passing blue eye. Measured changes at the actual rope and working wrists",pixels);
}
