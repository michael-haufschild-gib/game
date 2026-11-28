import assert from "node:assert/strict";
import { enter,freshJourney,Gestures,physicalWalk,anyId as item } from "../../web/app/game/testing/gestures-fixture.mjs";
import { receive,compare,remake } from "../../web/app/circles/08-fraud/wicket/rehearsal.mjs";
import { worldPoint } from "./mobile.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { quayCaller } from "./wicket-quay.mjs";
function go(p,scene,x){
  physicalWalk(p,scene*960+x);
  return new Gestures(p,scene);
}
async function counter(page,folder){
  const {play:p}=await enter(55),g=go(p,50,97);
  await mount(page,p.save(),50,190);
  await frame(page,folder,"street");
  g.move(item(g,1402),238,379);
  await mount(page,p.save(),50,193);
  await frame(page,folder,"street-green");
  g.move(item(g,1402),204,379);
  receive(g);
  const rear=go(p,53,727);compare(rear);
  await mount(page,p.save(),53,800);await frame(page,folder,"drawer");
  return p;
}
async function square(page,p,folder,route) {
  const g=go(p,55,84);
  remake(g,route);
  await mount(page,p.save(),55,170);
  await frame(page,folder,"desk-"+route);
  const square=await enter(63),j=square.play;
  const save=j.save();save.wicket=p.wicket.save();
  save.actorWorldX=63*960+111;save.feetY=null;
  await mount(page,save,63,203);await frame(page,folder,"square-"+route);
  const placed=(await freshJourney(save)).snapshot().drama;
  const clerk=placed.players.find(actor=>actor.role==="clerk");
  const boot=placed.leaf.boot;
  assert.ok(Math.abs(clerk.x-boot.x)<16,"the public sheet reached the chosen desk");
  const mark=route===1?boot:{x:clerk.touchX,y:clerk.reachY};
  const point=await worldPoint(page,63*960+mark.x,mark.y);
  assert.ok(point[0]>0 && point[0]<390,"the working clerk and his paper must be visible on the portrait screen");
  await page.touchscreen.tap(...point);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).drama.scenes
    .some(e=>e.scene===63 && e.choices.length===1),undefined,{timeout:18000});
  return page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX-63*960);
}
export async function wicketPortrait(page,folder){
  await quayCaller(page,folder);
  const p=await counter(page,folder),saved=p.save(),routes=[];
  for(const route of [1,2]){
    const at=await square(page,await freshJourney(saved),folder,route);
    assert.ok(at>(route===1?119:187),"Mara must walk to the current working desk");
    routes.push(at);
  }
  console.log("Street stool and lowered sash both delivered the clerk’s proof on the portrait stage", routes);
}
