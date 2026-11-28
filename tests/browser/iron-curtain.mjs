import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";

function pose(j){
  const {props,scene,targetX,shadowX}=j.snapshot();
  return {props,scene,targetX,shadowX};
}
export async function ironPortrait(page,folder){
  const g=await enter(46),j=g.play,cold=pose(j);
  g.dock(0,6);g.dock(1,7);g.move(2,343,403);g.move(4,676,410);g.wait(5);
  g.move(3,552,354);g.wait(8);
  const open=pose(j);
  const optics=await page.evaluate(async states=>(await import("../tests/browser/iron-curtain-probe.mjs")).sightSlot(states),[cold,open]);
  assert.ok(optics.opening< -35 && optics.shifted>750,JSON.stringify(optics));
  assert.ok(Math.abs(optics.slit)<=1 && optics.plate>4 && optics.dressed>35,JSON.stringify(optics));
  assert.ok(optics.canvasSlit===0 && optics.canvasPlate>15,JSON.stringify(optics));
  physicalWalk(j,g.origin+496);await mount(page,{...j.save(),browsing:true},46,536);
  await frame(page,folder,"the-light-below-the-iron");
  console.log("Mara under the iron shutter, through-slot and behind solid plate",optics);
}
