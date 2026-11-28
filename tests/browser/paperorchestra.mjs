import assert from "node:assert/strict";
import { at,origin,seated } from "../../web/app/circles/01-limbo/paperorchestra/fixture.mjs";
import { freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const stored=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function tap(page,x,y){
  const [sx,sy]=await worldPoint(page,origin+x,y);
  const size=page.viewportSize();
  assert.ok(sx>=0&&sx<size.width&&sy>0&&sy<size.height,"A physical action must be within the portrait viewport "+[x,y,sx,sy]);
  await page.touchscreen.tap(sx,sy);
}
async function reached(page,n){
  await page.waitForFunction(beat=>{
    const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
    return s.drama?.scenes.find(row=>row.scene===6)?.choices.length===beat;
  },n,{timeout:20000});
}
async function nextMark(page,pick=0){
  const j=await freshJourney(await page.evaluate(stored));
  const mark=j.snapshot().drama.marks[pick];
  await steadyCamera(page);
  await tap(page,mark.x,mark.y);
}
async function stroke(page,side,folder){
  const x=side==="toe"?749:810,y=side==="toe"?421:409;
  const cdp=await page.context().newCDPSession(page);
  const [sx,sy]=await worldPoint(page,origin+x,y);
  const [,endY]=await worldPoint(page,origin+x,y-35);
  const dispatch=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
  try{
    await dispatch("touchStart",[{x:sx,y:sy}]);
    await dispatch("touchMove",[{x:sx,y:endY}]);
    await page.waitForFunction(()=>{
      const s=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
      return s.paperorchestra?.lift>.33 && s.paperorchestra.lift<.7;
    },undefined,{timeout:12000});
    const s=await page.evaluate(stored);
    const bank=side==="toe"?728:853;
    assert.ok(Math.abs(s.actorWorldX-origin-bank)<2.5);
    assert.ok(Math.abs(s.feetY-(side==="toe"?423:409))<.7);
    await frame(page,folder,"orchestra-"+side+"-under-load");
    await dispatch("touchEnd",[]);
    await page.waitForFunction(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))
      .paperorchestra.lift<.025,undefined,{timeout:10000});
  }finally{await cdp.detach();}
}
async function fromBank(page,seed,side,folder){
  const p=await freshJourney(seed);
  at(p,side==="toe"?728:853);
  await mount(page,{...p.save(),browsing:true},6,826);
  if(side==="toe")await frame(page,folder,"orchestra-rebated-board");
  await stroke(page,side,folder);await steadyCamera(page);
  await tap(page,side==="toe"?749:810,side==="toe"?421:409);
  await reached(page,1);
  const row=await freshJourney(await page.evaluate(stored));
  const feet=side==="toe"?423:409,spot=side==="toe"?728:853;
  assert.ok(Math.abs(row.floorY-feet)<.7);
  assert.ok(Math.abs(row.trail.x-origin-spot)<3);
  assert.equal(row.wasm.orchestra_get(2),1);
  await frame(page,folder,"orchestra-"+side+"-bearing");
}
export async function paperOrchestraPortrait(page,folder){
  const seed=(await seated()).save();
  await fromBank(page,seed,"toe",folder);
  await fromBank(page,seed,"pin",folder);
  await nextMark(page);await reached(page,2);
  await nextMark(page,1);await reached(page,3);
  await frame(page,folder,"orchestra-left-handed-player");
  await steadyCamera(page);await tap(page,925,404);await reached(page,4);
  const final=await freshJourney(await page.evaluate(stored));
  assert.deepEqual(final.drama.book.get(6),[0,0,1,0]);
  assert.equal(final.wasm.orchestra_get(6),1);
  assert.ok(final.wasm.orchestra_get(3)>.97);
  await frame(page,folder,"orchestra-settled-timber");
}
