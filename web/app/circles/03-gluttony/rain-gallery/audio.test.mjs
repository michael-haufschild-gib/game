import assert from "node:assert/strict";
import test from "node:test";
import { hearTheCourt } from "./listening.mjs";
import { shuttersAt } from "./space.js";
import { galleryRain } from "./audio.js";
import { enter } from "../../../game/testing/gestures-fixture.mjs";

test("walking the kitchen passes four separate openings and the camera cannot shift the one shower",async()=>{
  const {open,browsed,cameraTravel,across,copper,stone}=await hearTheCourt();
  assert.ok(cameraTravel>100);
  assert.deepEqual(browsed,open);
  assert.deepEqual(across.map(ear=>{
    const paths=shuttersAt(ear).map(v=>v.gain);
    return paths.indexOf(Math.max(...paths));
  }),[0,1,2,3]);
  const at=ear=>shuttersAt(ear).reduce((sum,v)=>sum+v.gain,0);
  assert.ok(at(open)>at(stone)*1.13 && at(stone)>at(copper)*3);
  const gap=shuttersAt(stone);
  assert.ok(gap[0].pan<0 && gap[1].pan>0);
  assert.ok(gap[0].hz<shuttersAt(open)[0].hz-100);
});

test("crossing away or muting while the rain is decoding cannot start a shower in the next room",async()=>{
  const room=(await enter(14)).play.snapshot(),far=(await enter(18)).play.snapshot();
  let opening=0;
  const requests=[],audio={state:"running",currentTime:0,createGain(){opening++;throw Error("late courtyard");}};
  const rain=galleryRain(audio,{},()=>new Promise(done=>requests.push(done)));
  rain.update(far);assert.equal(requests.length,0);
  rain.update(room);rain.update(room);
  assert.equal(requests.length,1,"all four arches must share the acquisition");
  rain.clear();requests[0]({buffer:null});await Promise.resolve();
  rain.update(room);rain.update(far);requests[1]({buffer:null});await Promise.resolve();
  assert.equal(requests.length,2);
  assert.equal(opening,0,"a stale response must never connect to the speaker");
});
