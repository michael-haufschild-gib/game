import assert from "node:assert/strict";
import { setLantern,origin } from "../../web/app/circles/05-wrath/witness-lantern/rehearsal.mjs";
import { freshJourney,Gestures,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const save=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function show(page,save,center){
  await mount(page,{...save,browsing:true},34,center);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/witness-lantern/art/answer.webp")));
}
async function tap(page,x,y){
  const at=await worldPoint(page,origin+x,y),box=await page.locator("#projection").boundingBox();
  assert.ok(at[0]>box.x && at[0]<box.x+box.width && at[1]>box.y && at[1]<box.y+box.height,
    "A real touch must reach the visible part of the lantern table "+JSON.stringify({x,y,at}));
  await page.touchscreen.tap(...at);
}
function shadowReceipt(mode,{reading,listing,opposite,arrival}){
  const numbers=JSON.stringify({reading,listing,opposite,arrival});
  assert.ok(reading.nearAft>2 && reading.farAft>2 && reading.palm>.38,mode+" open slits must light distant masonry and painted skin "+numbers);
  assert.ok(listing.nearFore>3 && listing.nearMid<reading.nearMid*.18+.6 && listing.nearAft<reading.nearAft*.18+.6,
    mode+" west flap must stop light beyond itself while preserving the forward face "+numbers);
  assert.ok(listing.palm<reading.palm*.19+.15,mode+" the same opaque cuff and hand must lie in real shade after the hull rolls "+numbers);
  assert.ok(opposite.farMid>3 && opposite.farAft<reading.farAft*.18+.6,
    mode+" east flap must cast a shadow beyond the second sight while the intervening masonry stays bright "+numbers);
  assert.ok(reading.bare>2 && Math.abs(reading.behindWick)<.65 && Math.abs(reading.off)<.65 && arrival.high>2,
    mode+" only the bare source should light the backward wall, and high rays should clear the finite crowns "+numbers);
}
async function proof(page,states){
  const samples=Object.fromEntries(Object.entries(states).map(([key,r])=>[key,r.sample]));
  const reverse=new Gestures(await freshJourney(states.reading.save),34);
  reverse.move(0,371,380);reverse.wait(3.7);
  const r=reverse.play.snapshot();
  samples.opposite={...samples.reading,props:r.props,seatShadowX:r.seatShadowX,feederDepth:r.feederDepth};
  const both=await page.evaluate(async s=>(await import("../tests/browser/witness-lantern-probe.mjs")).publicWitnessProjection(s),samples);
  for(const [projector,c] of Object.entries(both)){
    assert.ok(c.fist>c.unlitFaces+1 && c.defence>c.unlitFaces+1,
      projector+" must throw both moving people only under the high show light "+JSON.stringify(c));
    assert.ok(c.caught>4 && c.deep>4 && c.thread>4,
      projector+" must clear the real sight plates before the sleeve and stitches are readable "+JSON.stringify(c));
    shadowReceipt(projector,c.light);
  }
  return both;
}
export async function witnessLanternPortrait(page,folder){
  const {g,...states}=await setLantern(),metrics=await proof(page,states);
  await show(page,states.announced.save,579);
  await frame(page,folder,"the-show-of-two-banks-across-the-gauge");
  await show(page,states.listing.save,613);
  await frame(page,folder,"the-listing-boat-covers-the-ninth-stitch");
  physicalWalk(g.play,origin+571);
  await show(page,g.play.save(),625);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/witness-lantern/art/clasp.webp")));
  await frame(page,folder,"adas-knuckles-close-on-the-wet-blue-sleeve");
  await tap(page,650,365);
  await page.waitForFunction(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).deposition[0]===3,
    undefined,{timeout:22000});
  const after=await page.evaluate(save);
  assert.ok(after.findings.includes(34),"Ada receives the rubbing after Mara opens the visible red crossing");
  await show(page,after,639);
  assert.equal((await page.evaluate(save)).deposition[0],3,"Mara cannot bring a second copy from upstream after a return");
  return metrics;
}
