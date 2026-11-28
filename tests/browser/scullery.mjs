import assert from "node:assert/strict";
import { openCharity } from "../../web/app/circles/03-gluttony/scullery/fixture.mjs";
import { compareFeet,serveSample } from "../../web/app/circles/03-gluttony/scullery/rehearsal.mjs";
import { freshJourney,by as atPantry } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const origin=20*960;
const save=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,x,y){await page.touchscreen.tap(...await worldPoint(page,origin+x,y));}
async function settleView(page){
  await page.waitForFunction(()=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    if(s.browsing)return true;
    const box=globalThis.document.querySelector(".projection").getBoundingClientRect();
    const width=Math.max(375,Math.min(960,540*box.width/box.height));
    const lead=Math.min(214,Math.max(110,width*.33));
    return Math.abs(s.cameraX-s.actorWorldX-s.posture.facing*lead)<1.2;
  },{},{timeout:12000});
}
async function move(page,x,y,toX,toY,label){
  await settleView(page);await tap(page,x,y);
  await page.getByText(label+" in hand.",{exact:true}).waitFor({timeout:12000});
  await settleView(page);await tap(page,toX,toY);
}
async function has(page,field,value){
  await page.waitForFunction(([i,v])=>{
    const f=JSON.parse(localStorage.getItem("ninth-bell.journey")).scullery?.fields;
    return f && Math.abs(f[i]-v)<.035;
  },[field,value],{timeout:14000});
}
export async function sculleryPortrait(page,folder){
  const j=await openCharity();serveSample(j);compareFeet(j);atPantry(j,20,151);
  const errors=[];
  page.on("pageerror",error=>errors.push(error.stack??error.message));
  page.on("console",message=>{if(message.type()==="error")errors.push(message.text());});
  try{await mount(page,{...j.save(),browsing:true},20,155);}
  catch(cause){
    const current=await page.evaluate(save);
    throw new Error(JSON.stringify({errors,load:await page.locator("#load").textContent(),
      actor:current?.actorWorldX,meal:current?.scullery}),{cause});
  }
  await frame(page,folder,"scullery-at-the-heel");
  await move(page,133,480,199,480,"Empty drying screen");await has(page,11,1);
  await move(page,174,459,202,449,"Next helping");await has(page,12,2);
  await frame(page,folder,"scullery-next-helping");
  const saved=await page.evaluate(save);
  const p=await freshJourney(saved);
  assert.equal(p.wasm.scullery_get(15),2);
  const beside=p.snapshot().terrain.find(v=>v.kind!==3 && v.kind!==5 && p.trail.x>=v.left && p.trail.x<=v.right);
  const deck=beside.y0+(beside.y1-beside.y0)*(p.trail.x-beside.left)/(beside.right-beside.left);
  assert.ok(deck>423 && Math.abs(p.trail.feet-deck)<1,"Mara's feet should meet the actual exit ramp");
  assert.equal(p.wasm.actor_get(9),0,"The drain below the serving window is dry");
  assert.equal(p.scullery.gate(),Infinity);
}
