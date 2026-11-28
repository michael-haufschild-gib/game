import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk,Gestures } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const room=35,origin=room*960;
function witness(j){
  physicalWalk(j,origin+455);
  new Gestures(j,room).wait(.7);
  const s=j.snapshot();
  const {scene,props,progress,gate,shadowX,targetX,feederDepth,actorX,actorWorldX,locomotion,floorY,facing,terrain}=s;
  const {mode,vx,vy,walked,brace,supportScene,deckLeft,deckRight}=locomotion;
  return {scene,origin,props,progress,gate,shadowX,targetX,feederDepth,actorX,actorWorldX,floorY,facing,terrain,
    locomotion:{mode,vx,vy,walked,brace,supportScene,deckLeft,deckRight}};
}
async function shutTomb(){
  const g=await enter(room);
  g.dock(2,6);g.move(1,290,313);g.move(3,695,369);g.wait(2);
  g.dock(4,7);g.move(3,695,309);g.wait(2);g.move(0,286,255);
  assert.equal(g.item(5).interactive,false);
  return g.play.save();
}
export async function rimLampPortrait(page,folder){
  const shut=await shutTomb();
  await mount(page,{...shut,browsing:true},room,332);
  await frame(page,folder,"lamplight-behind-the-blackout-slide");
  for(const x of [286,321])await page.touchscreen.tap(...await worldPoint(page,origin+x,347));
  const finished=await page.waitForFunction(()=>{
    const r=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    const a=r.locations.find(p=>p.scene===35)?.machine[0];return a>.42&&a<.46?r:null;
  },null,{timeout:16000});
  const middle=await finished.jsonValue(),j=await freshJourney(middle),g=new Gestures(j,room);
  assert.equal(g.item(5).interactive,true);
  g.move(0,367,255);const open=j.save();
  g.move(1,397,313);const rolled=j.save();
  const states=[];
  for(const record of [shut,middle,open,rolled])states.push(witness(await freshJourney(record)));
  const m=await page.evaluate(async samples=>(await import("../tests/browser/rim-lamp-probe.mjs")).readRimLamp(samples),states);
  assert.equal(m.lamps[0].length,1);assert.equal(m.lamps[1].length,2);
  assert.deepEqual(m.lamps[0][0],m.lamps[2][0],"the lit service vent stays at the wick throughout");
  assert.ok(m.lamps[0][0][3]>0&&m.lamps[0][0][5]>0);
  assert.deepEqual(m.lamps[1][0].slice(0,2),m.lamps[1][1].slice(0,2));
  assert.ok(m.lamps[1][1][3]<m.lamps[2][1][3]&&m.lamps[1][1][7]<m.lamps[2][1][7]);
  const beam=m.lamps[3][1];
  assert.ok(beam[0]-m.lamps[2][1][0]>100 && Math.abs(beam[0]+(345-beam[1])*beam[8]-635)<.1);
  for(const v of [m.gpu,m.canvas])assert.ok(v.linen>3 && v.stone>2 && v.ring>0,JSON.stringify(m));
  assert.ok(m.reflected[0]<m.reflected[1]&&m.reflected[1]<m.reflected[2],JSON.stringify(m));
  console.log("One burning wick behind three physical apertures, on the linen, stone and brass shoulder ring",m);
}
