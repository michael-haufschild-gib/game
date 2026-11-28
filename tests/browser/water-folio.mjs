import assert from "node:assert/strict";
import { enter,freshJourney,Gestures,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

function plate(play){
  const {scene,props,actorX,waterfolio,water,gate,flow,feederDepth,complete,basins,
    floorY,facing,showMara,locomotion,action}=play.snapshot(375);
  assert.ok(basins?.[0] && Math.abs(basins[0].depth-(394-props[6].y))<.001,
    "The painted cistern must carry the station's real retained depth on its first frame");
  return {scene,props,actorX,waterfolio,water,gate,flow,feederDepth,complete,
    floorY,facing,showMara,locomotion:{vx:locomotion.vx},action:action&&{propId:action.propId},
    basins:basins.map(b=>({...b,height:b.height&&Array.from(b.height)})),heldId:-1,focusId:-1};
}
async function approach(page,g){
  g.move(0,358,256);g.move(1,338,362.6);g.wait(7);
  g.inspect(10);const miss=plate(g.play);assert.equal(miss.waterfolio.wetWitness,false);
  g.move(2,512,253);g.wait(2);
  const ready=plate(g.play);assert.ok(ready.waterfolio.aligned && !ready.waterfolio.wetWitness);
  await mount(page,{...g.play.save(),browsing:true},39,440);
  const [x,y]=await worldPoint(page,39*960+374.5,330),size=page.viewportSize();
  assert.ok(x>0&&x<size.width&&y>0&&y<size.height);
  await page.touchscreen.tap(x,y);
  await page.waitForFunction(()=>{
    const checkpoint=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return checkpoint?.locations.find(r=>r.scene===39)?.machine[6]===1;
  },null,{timeout:18000});
  const record=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  assert.ok(Math.abs(record.actorWorldX-39*960-371)<3.5,JSON.stringify(record.actorWorldX));
  await frame(page,process.env.NINTH_BELL_EVIDENCE,"two-cuts-at-the-leather-eye");
  return {miss,ready,record};
}
function file(play){
  const g=new Gestures(play,39),wet=plate(play);
  g.move(0,300,256);g.move(1,338,336);g.wait(3);
  const dry=plate(play);assert.ok(dry.waterfolio.dry && dry.waterfolio.wetWitness);
  g.dock(3,8);g.dock(4,9);g.proof(5);
  physicalWalk(play,40*960+47);physicalWalk(play,39*960+643);
  const returned=plate(play);assert.ok(returned.complete && returned.props[5].interactive);
  assert.deepEqual([returned.props[3].y,returned.props[4].y],[349,383]);
  return {wet,dry,returned};
}
async function outsideGlass(){
  const g=await enter(39);
  g.move(0,358,256);g.move(2,558,253);g.wait(8);
  const s=plate(await freshJourney(g.play.save()));
  assert.ok(s.waterfolio.image.every(p=>p.x>488));
  return s;
}
export async function waterFolioPortrait(page){
  const g=await enter(39),{miss,ready,record}=await approach(page,g);
  const play=await freshJourney(record),stages={miss,ready,...file(play),far:await outsideGlass()};
  await mount(page,{...play.save(),browsing:true},39,611);
  await frame(page,process.env.NINTH_BELL_EVIDENCE,"the-question-and-the-crossed-beginning");
  const readings=await page.evaluate(async samples=>
    (await import("../tests/browser/water-folio-probe.mjs")).folioReadings(samples),stages);
  console.log("The two cistern lines",JSON.stringify(readings));
  for(const p of Object.values(readings)){
    assert.ok(p.angle>80 && p.meniscus>110 && p.pin>5 && p.join>140,JSON.stringify(p));
    assert.ok(p.visibleInk>36,"The registered image must reach the hood window");
    assert.equal(p.woodInk,0,"A sight ray outside the vessel cannot put ink in either hood window");
    assert.equal(p.untouched,0);
  }
}
