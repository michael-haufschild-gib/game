import assert from "node:assert/strict";
import { enter,freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { reconstructSignal } from "../../web/app/scenery/practicals/prompt/rehearsal.mjs";
import { readyRack } from "../../web/app/circles/08-fraud/apparatus/rack-rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const record=()=>JSON.parse(localStorage.getItem("ninth-bell.journey"));
async function watch(page) {
  await page.addInitScript(()=>{
    const proto=globalThis.CanvasRenderingContext2D.prototype,draw=proto.drawImage;
    let pieces=[];
    proto.drawImage=function(img,...args){
      const name=/silvio-(bare|cap|wrist|other-wrist)\.webp$/u.exec(img.currentSrc??"")?.[1];
      if(name) {
        const m=this.getTransform();
        pieces.push({name,layer:this.canvas,side:Math.sign(m.a*m.d-m.b*m.c),x:m.e,y:m.f});
      }
      return draw.apply(this,[img,...args]);
    };
    const queue=globalThis.GPUQueue.prototype,submit=queue.submit;
    queue.submit=function(...args){
      const face=pieces.find(p=>p.name==="bare"),caps=pieces.filter(p=>p.name==="cap"),hat=caps[0];
      if(face)globalThis.capStage={count:caps.length,onBody:hat?.layer===face.layer,flip:hat?.side*face.side,
        wrist:pieces.some(p=>p.name==="wrist"),other:pieces.some(p=>p.name==="other-wrist"),
        offset:hat?Math.hypot(face.x-hat.x,face.y-hat.y):0};
      pieces=[];
      return submit.apply(this,args);
    };
  });
}
async function exchange(page,scene,role,turns) {
  await steadyCamera(page);
  const j=await freshJourney(await page.evaluate(record));
  const p=j.snapshot().drama.marks.find(m=>m.role===role);
  assert.ok(p,"A resident must offer the next actual fitting");
  const point=await worldPoint(page,scene*960+p.x,p.y);
  assert.ok(point[0]>0 && point[0]<390,"Both people at the counter stay in the phone frame: "+point);
  await page.touchscreen.tap(...point);
  try{await page.waitForFunction(([id,n])=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.drama.scenes.find(p=>p.scene===id)?.choices.length===n;
  },[scene,turns],{timeout:18000});}
  catch(cause){throw new Error("At "+role+"'s hand "+point+" the house read "+await page.locator("#line").textContent(),{cause});}
}
async function view(page,onBody,flip,wrist=false) {
  await page.waitForFunction(([body,side,scar])=>{
    const p=globalThis.capStage;
    return p?.count===1 && p.onBody===body && (!side || p.flip===side) && scar===p.wrist;
  },[onBody,flip,wrist]);
  return page.evaluate(()=>globalThis.capStage);
}
async function atTheRack(page,folder) {
  const g=await enter(55);readyRack(g);
  const saved=g.play.save(),history=await page.evaluate(record);
  saved.drama.scenes.push(...history.drama.scenes.filter(s=>s.scene===37 || s.scene===41));
  await mount(page,{...saved,browsing:true},55,882);
  await exchange(page,55,"child",1);await exchange(page,55,"child",2);
  await view(page,true,-1,true);
  assert.equal(await page.evaluate(()=>globalThis.capStage.other),false);
  await exchange(page,55,"silvio",3);
  await page.waitForFunction(()=>globalThis.capStage?.other && globalThis.capStage.wrist);
  await frame(page,folder,"two-sleeves-under-the-rack");
}
export async function silvioCapPortrait(page,folder) {
  await watch(page);
  const first=await enter(37);
  await mount(page,{...first.play.save(),browsing:true},37,163);
  await exchange(page,37,"clerk",1);
  const worn=await view(page,true,1);
  await exchange(page,37,"silvio",2);await view(page,false,0);
  const loan=await page.evaluate(record);
  await exchange(page,37,"clerk",3);const deposit=await view(page,false,0);
  await frame(page,folder,"turnip-left-with-clerk");
  await mount(page,{...loan,browsing:true},37,164);
  await exchange(page,37,"silvio",3);
  await page.waitForFunction(offset=>{
    const p=globalThis.capStage;return p?.flip===-1 && Math.abs(p.offset-offset)<.65;
  },worn.offset);
  const returned=await view(page,true,-1);
  await frame(page,folder,"turnip-returned");
  const later=await enter(41);reconstructSignal(later);
  const journey=later.play.save(),prior=await page.evaluate(record);
  journey.drama.scenes.push(prior.drama.scenes.find(p=>p.scene===37));
  await mount(page,{...journey,browsing:true},41,803);
  await exchange(page,41,"clerk",1);const scar=await view(page,true,-1,true);
  await frame(page,folder,"turnip-in-scarred-hand");
  await atTheRack(page,folder);
  console.log("The returning cap and working sleeve", {worn,deposit,returned,scar});
}
