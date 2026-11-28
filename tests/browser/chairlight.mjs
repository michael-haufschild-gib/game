import assert from "node:assert/strict";
import { firstSeat } from "../../web/app/circles/06-heresy/chairlight/rehearsal.mjs";
import { anyId as fixture } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
const base=38*960;
const office=j=>{const r=j.snapshot();return {chairlight:r.chairlight,props:r.props};};
async function touch(page,g,k){
  const p=g.item(fixture(g,k));
  const point=await worldPoint(page,base+p.x,p.y),vp=page.viewportSize();
  assert.ok(point[0]>0&&point[0]<vp.width&&point[1]>0&&point[1]<vp.height,JSON.stringify({k,point,vp}));
  await page.touchscreen.tap(...point);
}
async function saved(page,phase,side,views){
  await page.waitForFunction(([p,s,v])=>{
    const box=JSON.parse(localStorage.getItem("ninth-bell.journey"))?.chairlight?.fields;
    return box&&(box[0]&7)===p&&((box[0]>>5)&3)===s&&((box[0]>>3)&3)===v;
  },[phase,side,views],{timeout:18000});
}
export async function chairPortrait(page,folder){
  const g=await firstSeat(),j=g.play;
  g.inspect(fixture(g,3002));const upper=office(j);
  await mount(page,{...j.save(),browsing:true},38,480);
  await frame(page,folder,"what-the-witness-chair-hides");
  await touch(page,g,3000);await saved(page,1,1,1);
  g.inspect(fixture(g,3000));
  await touch(page,g,3003);await saved(page,1,1,3);
  await frame(page,folder,"the-lit-hand-beneath-the-chair");
  g.inspect(fixture(g,3003));const lower=office(j);
  g.inspect(fixture(g,3001));g.inspect(fixture(g,3004));
  for(let i=0;i<180&&j.wasm.chair_read(3)>.18;i++)j.tick(1/60);
  const empty=office(j);assert.ok(empty.chairlight.load<.19&&empty.chairlight.phase===2);
  g.wait(7);const occupied=office(j);
  const marks=await page.evaluate(async rooms=>(await import("../tests/browser/chairlight-probe.mjs")).chairPaint(rooms),
    [upper,lower,empty,occupied]);
  assert.ok(marks.opening>40&&marks.risingOak>80&&marks.newOccupant>100,JSON.stringify(marks));
  assert.equal(marks.realHand,0,"the original rail hand must stay lit in its real position");
  await mount(page,{...j.save(),browsing:true},38,550);
  await frame(page,folder,"the-clerk-takes-silvios-weight");
  console.log("Two occupied sightlines, the empty cushion and its second witness",marks);
}
