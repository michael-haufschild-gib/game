import assert from "node:assert/strict";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { enter,freshJourney } from "../../web/play/gestures-fixture.mjs";
import { by,dock,take } from "../../web/paytube/rehearsal.mjs";
import { correction,matchEnds,stubs } from "../../web/twodoors/rehearsal.mjs";
async function touch(page,scene,x,y){
  const [px,py]=await worldPoint(page,scene*960+x,y),v=page.viewportSize();
  assert.ok(px>0&&px<v.width&&py>0&&py<v.height);
  await page.touchscreen.tap(px,py);
}
async function cast(page,scene,from,to){await steadyCamera(page);await touch(page,scene,...from);await touch(page,scene,...to);}
async function checkpoint(page,index,target){
  await page.waitForFunction(([i,v])=>JSON.parse(localStorage.getItem("ninth-bell.journey")).twoDoors.fields[i]===v,
    [index,target],{timeout:18000});
}
async function resumed(page){
  return freshJourney(await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey"))));
}
async function watched(page,folder,name,scene,mark,center){
  const journey=await resumed(page),audience=by(journey,scene,mark);
  audience.wait(4);
  await mount(page,{...journey.save(),browsing:true},scene,center);
  await frame(page,folder,name);
}
async function courier(page,folder,ready){
  const run=await freshJourney(ready),desk=by(run,54,798);
  take(desk,3211);take(desk,3215);by(run,54,110);
  await mount(page,{...run.save(),browsing:true},54,102);
  await touch(page,54,113,372);await checkpoint(page,25,1);
  await steadyCamera(page);await touch(page,54,82,386);await checkpoint(page,14,2);
  const last=await resumed(page);by(last,53,852);
  await mount(page,{...last.save(),browsing:true},53,943);
  await touch(page,53,872,390);await checkpoint(page,14,3);
  await watched(page,folder,"two-doors-two-actual-postings",53,792,954);
}
async function proof(page,folder,play){
  const g=by(play,60,114);
  dock(g,3220,3228);dock(g,3221,3229);dock(g,3226,3224);dock(g,3223,3225);take(g,3227);
  await mount(page,{...play.save(),browsing:true},60,125);
  await frame(page,folder,"the-unsupported-crossing-word");
  await cast(page,60,[117,399],[156,349]);await checkpoint(page,21,1);
  await steadyCamera(page);await touch(page,60,193,348);await checkpoint(page,24,1);
  await watched(page,folder,"the-two-fates-one-left-open",60,227,135);
  const issued=await resumed(page);by(issued,63,591);
  await mount(page,{...issued.save(),browsing:true},63,690);
  await frame(page,folder,"the-street-offcut-in-daylight");
  await touch(page,63,644,352);
  await page.waitForFunction(()=>globalThis.document.querySelector("#line").textContent.includes("Mino Raso’s lodger"));
}
export async function twoDoorsPortrait(page,folder){
  const play=(await enter(63)).play;
  by(play,53,799);await mount(page,{...play.save(),browsing:true},53,869);
  await frame(page,folder,"viola-and-the-oxblood-door");
  await cast(page,53,[848,342],[888,342]);await checkpoint(page,0,1);
  await cast(page,53,[831,395],[858,373]);await checkpoint(page,2,1);
  const back=await resumed(page);
  stubs(back);const g=matchEnds(back);
  await courier(page,folder,back.save());
  take(g,3212);take(g,3219);
  await mount(page,{...back.save(),browsing:true},54,843);
  await cast(page,54,[857,357],[881,357]);await checkpoint(page,15,4);
  await steadyCamera(page);await touch(page,54,922,372);await checkpoint(page,17,1);
  await watched(page,folder,"the-fourth-day-beneath-the-tear",54,690,836);
  correction(back,g);await proof(page,folder,back);
}
