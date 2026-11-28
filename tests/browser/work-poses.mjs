import assert from "node:assert/strict";
import { enter,freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { handhold } from "../../web/app/game/input/handholds.js";
import { propName } from "../../web/app/game/journey/machine.js";
import { mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

function sheet(s) {
  const {scene,props,action,actorX,actorWorldX,origin,floorY,facing,terrain,locomotion}=s;
  const {vx,vy,mode,anchorX,anchorY,walked,waterline}=locomotion;
  return {scene,props,action,actorX,actorWorldX,origin,floorY,facing,terrain,dt:1/60,time:3,
    reducedMotion:true,locomotion:{vx,vy,mode,anchorX,anchorY,walked,waterline}};
}
function stroke(g,id,x,y){
  const out=[];
  g.grip(id);g.tap(x,y);
  for(let i=0;i<700;i++){
    g.play.tick(1/60);
    const s=g.play.snapshot();
    if(s.action?.phase==="operate" && Math.abs(s.locomotion.vx)>5 && s.action.hands===2 && i%6===0)out.push(sheet(s));
  }
  return out;
}
async function ladder(){
  const g=await enter(0),j=await freshJourney({...g.play.save(),actorWorldX:710,feetY:null,posture:undefined});
  j.walk(774,373);
  let stopped=false;const out=[];
  for(let i=0;i<180;i++){
    j.tick(1/60);
    const s=j.snapshot(),mode=s.locomotion.mode;
    if(mode===5 && !stopped){j.interruptWalk();stopped=true;}
    if(mode===5 || mode===6)out.push(sheet(s));
    if(out.length===14 && stopped)j.walk(774,373);
  }
  return out;
}
async function benchTouch(page,g){
  const prop=g.item(0),grip=handhold(6,prop),origin=6*960;
  await mount(page,{...g.play.save(),browsing:true},6,371);
  await page.touchscreen.tap(...await worldPoint(page,origin+grip.x,grip.y));
  await page.getByText(propName(prop)+" in hand.",{exact:true}).waitFor({timeout:14000});
  await steadyCamera(page);
  await page.touchscreen.tap(...await worldPoint(page,origin+444,373));
  await page.waitForFunction(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))
    .locations.find(p=>p.scene===6)?.machine[0]>425,undefined,{timeout:16000});
}
export async function workPosesPortrait(page){
  const bench=await enter(6);
  await benchTouch(page,bench);
  const pig=await enter(0);
  const record={shove:stroke(bench,0,444,373),back:stroke(pig,0,491,286),rail:await ladder()};
  const ink=await page.evaluate(async frames=>(await import("../tests/browser/work-poses-probe.mjs")).paintedFrames(frames),record);
  for(const route of [ink.shove,ink.back]){
    assert.ok(route.length>5 && route.every(p=>p.hit<.05));
    assert.ok(route.filter(p=>p.spread>7 && p.reach<38.1).length>3);
  }
  const paused=ink.rail.filter(r=>r.mode===5);
  assert.ok(paused.length>=14 && paused.every(p=>p.free[1]>p.far[1]+9));
  assert.ok(ink.rail.filter(p=>p.mode===6&&Math.abs(p.far[1]-373)<.2).length>6);
  console.log("390px touch shifted the bench; measured both painted wrists during shove, backed load and stopped rail",
    {shove:ink.shove.length,back:ink.back.length,rail:ink.rail.length});
}
