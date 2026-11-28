import assert from "node:assert/strict";
import { freshJourney,fitting } from "../../web/app/game/testing/gestures-fixture.mjs";
import { seam,westDoor } from "../../web/app/circles/09-treachery/icehands/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const saved=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,x,y){
  const point=await worldPoint(page,seam+x,y),v=page.viewportSize();
  assert.ok(point[0]>=0&&point[0]<v.width&&point[1]>=0&&point[1]<v.height,
    "The real handhold must be on the portrait stage "+JSON.stringify({point,x,y}));
  await page.touchscreen.tap(...point);
}
async function state(page,i,value){
  await page.waitForFunction(([i,n])=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    return Math.abs((s.icehands?.fields[i]??Infinity)-n)<.011;
  },[i,value],{timeout:18000});
  return page.evaluate(saved);
}
async function take(page,name,x,y){
  await tap(page,x,y);
  await page.getByText(name+" in hand.",{exact:true}).waitFor({timeout:16000});
}
function joint(s){
  const a=s.icehands.fields;
  return 452+a[2]+(a[3]-a[2])*55/128-39;
}
export async function iceHandsPortrait(page,folder){
  const g=await westDoor(),p=fitting(g,4100);
  await mount(page,{...g.play.save(),browsing:true},58,900);
  await tap(page,p.x-960,p.y);
  let record=await state(page,0,1);
  await take(page,"Wide bobbin in the double sleeve",-17,joint(record));
  await tap(page,-35,joint(record));
  record=await state(page,6,-1);
  assert.ok(record.feetY>456 && Math.abs(record.actorWorldX-seam+57)<5);
  await frame(page,folder,"a-white-mark-on-the-bobbin");
  const original=await freshJourney(record);
  assert.ok(original.floorY>456 && original.wasm.actor_get(4)===8);
  await mount(page,{...record,browsing:true},58,907);
  await take(page,"Bronze trim slide",-96+35*record.icehands.fields[1],406);
  await tap(page,-82,406);record=await state(page,1,.4);
  await take(page,"Wide bobbin in the double sleeve",-17,joint(record));
  await tap(page,-35,joint(record));const freed=await state(page,7,1);
  assert.equal(freed.icehands.fields[6],0);
  await frame(page,folder,"the-hand-opens-inside-the-wool");
  console.log("The upper road, loaded lower leaf and restored working hands",{underfoot:record.feetY,
    street:original.trail.terrain(58).at(-1).y1,sleeve:freed.icehands.fields[7]});
}
