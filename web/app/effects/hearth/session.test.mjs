import assert from "node:assert/strict";
import test from "node:test";
import { atShoulder,haul,lend,wait,wing } from "../../circles/02-lust/roofseam/rehearsal.mjs";
import { freshJourney } from "../../game/testing/gestures-fixture.mjs";
import { HearthSession } from "./session.js";

// The observer stands west of the grate. Its lamp and draught reach this
// stretch of floor although the burning aperture lies just outside the frame.
const west={x:wing-320,w:375,y:0,h:540};
function sample(fire,j,{time=0,dt=1/36,reduced=true,view=west}={}){
  const room={scene:14,origin:wing,roofseam:j.roofseam.snapshot(14)};
  fire.prepare({scene:14,locations:[room],time,dt,reducedMotion:reduced},view);
  return room;
}
test("the west floor receives the copper’s screened fire and remains steady during pause or reduced motion",async()=>{
  const g=await atShoulder(),j=g.play,fire=new HearthSession(j.wasm);
  const first=sample(fire,j);
  assert.ok(first.firebox.power>0 && first.firebox.power<first.firebox.bedPower);
  assert.equal(first.grateFire.power,0);
  const resting=sample(fire,j,{time:200,dt:0,reduced:false});
  assert.deepEqual(resting.firebox,first.firebox);
  assert.deepEqual(sample(fire,j,{time:201}).firebox,first.firebox);
  const away=sample(fire,j,{time:202,reduced:false,view:{...west,x:wing+615}});
  assert.equal(away.firebox,null);
  assert.deepEqual(sample(fire,j,{time:203,dt:0}).firebox,first.firebox);
  const moving=sample(fire,j,{time:203.1,dt:.1,reduced:false});
  assert.ok(moving.firebox.revision>first.firebox.revision && moving.firebox.cx!==first.firebox.cx);
});

test("the worked roof admits heat to the east grate only when Tilde’s shovel finishes tipping",async()=>{
  const g=await atShoulder(),j=g.play,fire=new HearthSession(j.wasm);
  sample(fire,j);
  haul(g,true);wait(g,s=>s.load<.14,"The roof did not empty");
  lend(g);wait(g,s=>s.phase===6,"The uncovered coal did not reach the east grate");
  const lift=sample(fire,j);
  assert.equal(lift.grateFire.power,0);
  wait(g,s=>s.phase===7,"The shovel did not deposit its coal");
  let lit;
  for(let i=0;i<90;i++)lit=sample(fire,j,{time:i/36});
  assert.ok(lit.grateFire.power>0 && lit.grateFire.exhaust>0);
  assert.deepEqual(sample(fire,j,{time:3}).grateFire,lit.grateFire);
  assert.deepEqual(lit.firebox,lift.firebox);
  const resumed=await freshJourney(j.save());
  const returned=sample(new HearthSession(resumed.wasm),resumed);
  assert.ok(returned.grateFire.power>0 && returned.grateFire.cy<.9);
});
