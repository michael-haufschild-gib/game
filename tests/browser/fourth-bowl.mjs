import assert from "node:assert/strict";
import { enter,freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { tracePaint,onStage } from "./ink-on-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { shot } from "./shades.mjs";

const photo=(j,extras={})=>shot(j,{breadrace:j.snapshot().breadrace,...extras});
function ripen(play,level){
  for(let i=0;i<360 && play.wasm.meter(43)<level;i++)play.tick(1/60);
}
function assertDinnerCrossed(r){
  assert.ok(r.miller>560 && r.women>510 && r.examine>38 && r.density>7,JSON.stringify(r));
  assert.ok(r.changesHands>32 && r.inBowl>4 && r.stayed===0 && r.stone===0,JSON.stringify(r));
}
function atBalance(g){
  g.dock(0,11);g.dock(1,12);g.dock(3,13);g.inspect(7);g.wait(2);
  g.move(5,620,392);g.dock(2,1);g.wait(2);
}
async function inspectWicket(page,g,folder){
  await mount(page,{...g.play.save(),browsing:true},15,475);
  await onStage(page,"the-fourth-bowl");
  await frame(page,folder,"the-extra-bowl-at-the-bread-wicket");
  const knot=g.item(6);
  await page.touchscreen.tap(...await worldPoint(page,g.origin+knot.x,knot.y));
  const done=await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.locations.some(r=>r.scene===15 && r.machine[9]===1)?s:null;
  },undefined,{timeout:15000});
  return freshJourney(await done.jsonValue());
}
export async function rationPortrait(page,folder){
  await tracePaint(page);
  const g=await enter(15),clear=photo(g.play);
  g.inspect(7);g.inspect(10);g.wait(2);const afloat=photo(g.play);
  g.inspect(8);g.inspect(10);g.wait(2);const sank=photo(g.play);
  atBalance(g);
  const served=await inspectWicket(page,g,folder);
  ripen(served,.15);
  const offering=photo(served);
  assert.ok(offering.breadrace.stamped && offering.breadrace.captured>.66 && offering.breadrace.travel<.3);
  ripen(served,1);
  const end=photo(served);
  await mount(page,{...served.save(),browsing:true},15,413);
  await onStage(page,"the-fourth-bowl");await frame(page,folder,"livias-bread-in-the-fourth-bowl");
  const r=await page.evaluate(async shots=>(await import("../tests/browser/fourth-bowl-probe.mjs")).lookThroughWickets(shots),
    {waiting:clear,empty:{...clear,without:"people"},husk:{...afloat,dt:.1,advance:18},salt:{...sank,dt:.1,advance:18},
      giving:offering,given:end,still:photo(await freshJourney(served.save()))});
  assertDinnerCrossed(r);
  console.log("The miller follows the floating and sinking samples; one piece of Livia’s dinner crosses into Tecla’s fourth bowl",r);
}
