import assert from "node:assert/strict";
import { mount,frame } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { enter,freshJourney } from "../../web/play/gestures-fixture.mjs";
import { by } from "../../web/paytube/rehearsal.mjs";
import { atLock } from "../../web/gunwale/rehearsal.mjs";
async function tap(page,scene,p){
  const [x,y]=await worldPoint(page,scene*960+p.x,p.y),view=page.viewportSize();
  assert.ok(x>0&&x<view.width&&y>0&&y<view.height,"The gunwale or offered hand must be in view");
  await page.touchscreen.tap(x,y);
}
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
async function until(page,index,value){
  await page.waitForFunction(([i,v])=>JSON.parse(localStorage.getItem("ninth-bell.journey")).gunwale?.fields[i]===v,
    [index,value],{timeout:17000});
}
async function turn(page,folder,offered,route){
  const p=await freshJourney(offered);by(p,33,route===1?52:118).wait(.5);
  const q=k=>p.snapshot().props.find(prop=>prop.kind===k);
  await mount(page,{...p.save(),browsing:true},33,76);
  await tap(page,33,q(route===1?3803:3805));
  await tap(page,33,q(route===1?3804:3806));await until(page,2,route);
  const after=await freshJourney(await save(page));by(after,33,145).wait(6.4);
  const work=after.snapshot().props.find(prop=>prop.kind===3807);
  await mount(page,{...after.save(),browsing:true},33,93);
  await tap(page,33,work);await until(page,12,1);
  const late=await freshJourney(await save(page));by(late,32,916).wait(2);
  await mount(page,{...late.save(),browsing:true},33,27);
  await frame(page,folder,route===1?"berto-ships-an-oar":"vanna-takes-the-fish-creel");
}
async function wrongHead(page,folder){
  const g=await enter(32);by(g.play,32,727).wait(2);
  const rail=g.play.snapshot().props.find(prop=>prop.kind===3800);
  await mount(page,{...g.play.save(),browsing:true},32,850);await tap(page,32,rail);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).gunwale?.fields[10]>.08);
  assert.equal((await save(page)).gunwale.fields[0],0,"Water pressure lifts the timber off the fork");
  await frame(page,folder,"the-stern-jumps-the-fork");
}
async function walkIntoMud(page){
  await tap(page,32,{x:932,y:421});
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX>32*960+924,
    undefined,{timeout:17000});
  await tap(page,33,{x:42,y:421});
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX>33*960+37,
    undefined,{timeout:17000});
}
export async function gunwalePortrait(page,folder){
  await wrongHead(page,folder);
  const p=await atLock();by(p,32,730).wait(1);
  const rail=p.snapshot().props.find(prop=>prop.kind===3800);
  await mount(page,{...p.save(),browsing:true},32,848);
  await frame(page,folder,"vanna-at-the-red-stern");await tap(page,32,rail);await until(page,0,1);
  await walkIntoMud(page);
  const end=await freshJourney(await save(page));by(end,33,57).wait(2);
  await mount(page,{...end.save(),browsing:true},33,47);
  const pad=end.snapshot().props.find(prop=>prop.kind===3802);
  await tap(page,33,pad);await until(page,1,1);
  const offered=await save(page),release=await freshJourney(offered);by(release,32,928).wait(2.4);
  await mount(page,{...release.save(),browsing:true},33,44);
  await frame(page,folder,"berto-lifts-the-striped-pad");
  await turn(page,folder,offered,1);await turn(page,folder,offered,2);
}
