import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { carryToGlass } from "./bread-race-touch.mjs";
import { checkBalanceMarks } from "./bread-race-scale.mjs";

function photograph(play){
  const s=play.snapshot(375);
  return {scene:15,props:s.props,gate:s.gate,water:s.water,flow:s.flow,shadowX:s.shadowX,breadrace:s.breadrace,
    basins:s.basins?.map(b=>({...b,height:b.height&&Array.from(b.height)})),focusId:-1,heldId:-1};
}
function samples(g){
  const empty=photograph(g.play);
  g.inspect(6);assert.equal(g.play.snapshot().breadrace.sample,0);
  g.inspect(10);const flourDown=photograph(g.play);g.wait(2);
  const paste=photograph(g.play);
  g.inspect(7);g.inspect(10);g.wait(2);const afloat=photograph(g.play);
  g.inspect(8);g.inspect(10);g.wait(2);
  return {empty,flourDown,paste,afloat,salt:photograph(g.play)};
}
function water(g){
  g.dock(1,11);g.dock(3,13);g.inspect(7);g.wait(1.6);
  const miss=photograph(g.play);assert.ok(miss.breadrace.husks.some(x=>x>.5) && miss.water===0);
  g.move(1,355,345);g.dock(0,11);g.dock(1,12);g.wait(2);
  physicalWalk(g.play,15*960+590);
  const catchment=photograph(g.play),checkpoint=g.play.save();
  g.grip(5);g.tap(620,392);
  let closing;
  for(let i=0;i<1200;i++){
    g.play.tick(1/60);
    const b=g.play.snapshot().breadrace;
    if(!closing && b.inlet<.002 && b.discharge>.05)closing=photograph(g.play);
    if(!g.play.input.action)break;
  }
  assert.ok(closing && catchment.water>.66,"Some of the race must still empty after Mara closes its mouth.");
  g.wait(9);
  return {miss,catchment,closing,dry:photograph(g.play),checkpoint};
}
function sendToOven(g){
  g.dock(2,1);g.wait(2);
  const weighed=photograph(g.play);
  g.grip(6);g.settle(6);
  assert.ok(g.play.snapshot().breadrace.stamped,"The real flour seam must clear the sealed measure.");
  g.wait(2.25);
  const travelling=photograph(g.play),x=travelling.breadrace.travel;
  assert.ok(x>.08 && x<.68 && g.play.snapshot().complete===false,"The miller can send flour before Mara reads his receipt.");
  g.proof(9);g.wait(5);
  return {weighed,travelling,oven:photograph(g.play)};
}
async function tapGate(page,y){
  const at=await worldPoint(page,15*960+620,y),v=page.viewportSize();
  assert.ok(at[0]>0&&at[0]<v.width&&at[1]>0&&at[1]<v.height,JSON.stringify(at));
  await page.touchscreen.tap(...at);
}
export async function breadRacePortrait(page){
  await carryToGlass(page);
  await checkBalanceMarks(page,process.env.NINTH_BELL_EVIDENCE);
  const g=await enter(15),pinches=samples(g);
  const {checkpoint,...race}=water(g);
  const meal=sendToOven(g);
  await mount(page,{...checkpoint,browsing:true},15,608);
  await tapGate(page,325);await tapGate(page,392);
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    const row=s?.locations.find(r=>r.scene===15);
    return row&&row.machine[5]<.01 && row.machine[6]>.66;
  },null,{timeout:18000});
  await frame(page,process.env.NINTH_BELL_EVIDENCE,"breadline-closing-the-wet-race");
  const values=await page.evaluate(async states=>
    (await import("../tests/browser/bread-race-probe.mjs")).readBreadRace(states),{...pinches,...race,...meal});
  console.log("Breadline working surfaces",JSON.stringify(values));
  for(const v of Object.values(values)){
    assert.ok(v.wetTrough>200 && v.tail>20 && v.inlet===0 && v.wall===0,JSON.stringify(v));
    assert.ok(v.wetFlour>8 && v.control===0 && v.floatingSalt>14 && v.dryComparison>10,JSON.stringify(v));
    assert.ok(v.arrived>35 && v.rolling>28 && v.signed>22,JSON.stringify(v));
  }
}
