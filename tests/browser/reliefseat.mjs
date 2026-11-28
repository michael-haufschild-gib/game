import assert from "node:assert/strict";
import { freshJourney,by as atSeat,move as slide } from "../../web/app/game/testing/gestures-fixture.mjs";
import { raiseRentWheel } from "../../web/app/circles/04-greed/reliefseat/fixture.mjs";
import { seeBoth,supportSeat } from "../../web/app/circles/04-greed/reliefseat/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const base=24*960;
const stored=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,x,y){await page.touchscreen.tap(...await worldPoint(page,base+x,y));}
async function placed(page,i,n){
  await page.waitForFunction(([k,v])=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))
    .reliefseat?.fields[k]===v,[i,n],{timeout:18000});
}
async function steady(page){
  await page.waitForFunction(()=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    const box=globalThis.document.querySelector(".projection").getBoundingClientRect();
    const w=Math.max(375,Math.min(960,540*box.width/box.height));
    const lead=Math.min(214,Math.max(110,w*.33));
    return s.browsing || Math.abs(s.cameraX-s.actorWorldX-s.posture.facing*lead)<1.2;
  },{},{timeout:12000});
}
async function sharedBay(page,folder){
  const p=await raiseRentWheel(),g=seeBoth(p);
  slide(g,2109,807,338);atSeat(p,24,792);
  await mount(page,{...p.save(),browsing:true},24,855);
  await frame(page,folder,"relief-seat-on-the-rail");
  await tap(page,794,326);
  await page.getByText("Outer stud in hand.",{exact:true}).waitFor({timeout:12000});
  await steady(page);await tap(page,813,348);await placed(page,12,1);
  await steady(page);await tap(page,862,394);await placed(page,20,1);
  await frame(page,folder,"relief-seat-under-a-passenger");
  const next=await freshJourney(await page.evaluate(stored));
  assert.equal(next.reliefseat.gate(),Infinity);
  assert.ok(next.wasm.seat_get(18) && next.wasm.seat_get(33),"A real roll and an actual handover are required");
}
export async function reliefSeatPortrait(page,folder){
  await sharedBay(page,folder);
  const p=await raiseRentWheel(),g=seeBoth(p);
  supportSeat(g,2);atSeat(p,24,922);
  await mount(page,{...p.save(),browsing:true},24,900);
  await tap(page,862,394);await placed(page,20,2);
  await frame(page,folder,"relief-seat-beside-irene");
  const opened=await freshJourney(await page.evaluate(stored));
  const s=opened.reliefseat.snapshot(24);
  assert.equal(s.returned,1);
  assert.ok(s.seatX>910 && Math.abs(s.lenaX-s.ireneX)<19);
}
