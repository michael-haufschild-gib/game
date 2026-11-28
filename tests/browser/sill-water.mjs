import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";

function photo(s){
  const {scene,sillWater,props,flow,water}=s;
  return {scene,sillWater,props,flow,water,origin:46*960,time:0,reducedMotion:true,
    basins:s.basins.map(b=>({...b,height:b.height?Array.from(b.height):null}))};
}
function openingLink(g){
  const separate=photo(g.play.snapshot());
  g.grip(3);g.tap(552,354);
  let best=-1,both;
  for(let i=0;i<480;i++){
    g.play.tick(1/60);
    const s=g.play.snapshot();
    if(s.sillWater.levels[1]>388 || s.sillWater.transfer<.01 || s.basins.some(b=>!b.height))continue;
    const pulse=s.basins.reduce((sum,b)=>sum+Math.max(...b.height)-Math.min(...b.height),0);
    if(pulse>best){both=photo(s);best=pulse;}
  }
  assert.ok(best>.002,"opening the valve between the tanks must disturb the receiving well");
  return [both,separate];
}
export async function sillWaterPortrait(page,folder){
  await tracePaint(page);
  const g=await enter(46),j=g.play;
  g.dock(1,6);g.dock(0,7);g.move(2,343,403);g.wait(3);
  const samples=openingLink(g);
  physicalWalk(j,g.origin+510);
  await mount(page,{...j.save(),browsing:true},46,555);
  for(const key of ["sill-wide","sill-narrow","sill-pipe","sill-float"])await onStage(page,key);
  await frame(page,folder,"the-two-corks-in-the-red-water");
  const r=await page.evaluate(async pair=>(await import("../tests/browser/sill-water-probe.mjs")).inTheChambers(...pair),samples);
  assert.ok(r.west>12 && r.east>12 && r.submerged>130 && r.air===0,JSON.stringify(r));
  assert.ok(r.valve>5 && r.collar===0,JSON.stringify(r));
  console.log("Corks exchanged, transfer through the glass, wet rail and dry rail",r);
}
