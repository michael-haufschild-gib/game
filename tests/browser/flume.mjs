import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { tracePaint,onStage } from "./ink-on-stage.mjs";

function freezeWater(j){
  const s=j.snapshot(375);
  return {scene:0,water:s.water,gate:s.gate,feederDepth:s.feederDepth,time:1,dt:0,reducedMotion:true,
    basins:s.basins.map(tank=>({...tank,height:Array.from(tank.height??[])}))};
}
function lifting(g){
  g.wait(.5);g.dock(0,1);
  let strongest=-1,chosen;
  for(let i=0;i<110;i++){
    g.play.tick(1/60);const s=freezeWater(g.play);
    const wave=s.basins.reduce((sum,t)=>sum+Math.max(0,...t.height)-Math.min(0,...t.height),0);
    if(wave>strongest && s.water>.02){strongest=wave;chosen=s;}
  }
  assert.ok(strongest>.05,"Operating the opening rig has to send a wave through its vessels");
  return chosen;
}
export async function flumePortrait(page,folder){
  await tracePaint(page);
  const g=await enter(0),moving=lifting(g);
  const r=await page.evaluate(async s=>(await import("../tests/browser/flume-probe.mjs")).bottomLight(s),moving);
  assert.ok(r.focusing>60 && r.wet>170 && r.outside===0,JSON.stringify(r));
  console.log("The working reservoir focuses light below the actual moving surface with dry timber undisturbed",r);
  physicalWalk(g.play,569);
  await mount(page,{...g.play.save(),browsing:true},0,562);
  for(const key of ["wet-lining","oak-beam","oxblood-register"])await onStage(page,key);
  await frame(page,folder,"the-opening-flume-under-the-house-lamp");
}
