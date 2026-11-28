import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../game/testing/gestures-fixture.mjs";
import { witnessHand,witnessPose } from "./performance.js";
import { sightLine,underIron } from "./evidence.js";
import { atTheModel,atTheSquare,meet } from "./rehearsal.mjs";

const motion=()=>({moving:0,sitting:0});
const free=[8,-48];
function pose(s,m,frame) {
  const body={hip:[-1,-48],shoulder:[0,-79],lean:.055};
  witnessPose({...s,dt:1/60,time:frame/60},m,body);
  return {hip:body.hip,lean:body.lean,near:witnessHand(body,false,free),far:witnessHand(body,true,free)};
}
function wait(s,m,frames,start=0) {
  let body;
  for(let i=0;i<frames;i++)body=pose(s,m,start+i);
  return body;
}

test("the second face in Neri's spoon can make Mara fold at the hip only while the girl has it",async()=>{
  const {play}=await enter(16);
  meet(play);
  const polished=play.snapshot();
  assert.equal(sightLine(polished),false);
  meet(play);
  const turned=play.snapshot();
  const girl=turned.drama.objects.find(o=>o.owner==="child" && o.kind==="spoon");
  physicalWalk(play,turned.origin+girl.x-53);
  physicalWalk(play,turned.origin+girl.x-32);
  const returned=await freshJourney(play.save());
  const m=motion(),stage=returned.snapshot(),body=wait(stage,m,36);
  assert.ok(body.hip[1]>-44 && body.lean>.3,"her body folds, with the spoon still in the girl's hand");
  const working=pose({...stage,action:{phase:"approach"}},m,37);
  assert.deepEqual(working.near,free);
  assert.deepEqual(wait(stage,m,130,38).hip,[-1,-48],"standing beside the girl cannot loop the laugh");
});

test("Mara lays her palms a little apart only under the genuine pig's raking light",async()=>{
  const g=await enter(26);
  g.move(0,376,355);g.move(1,504,310);g.move(2,313,403);
  physicalWalk(g.play,g.origin+510);
  assert.equal(sightLine(g.play.snapshot()),false);
  g.move(0,555,355);g.wait(.4);
  physicalWalk(g.play,g.origin+485);physicalWalk(g.play,g.origin+512);
  g.wait(.65);
  const s=g.play.snapshot(),m=motion(),body=wait(s,m,44);
  assert.ok(body.near[0]>24 && body.far[0]>20 && body.far[1]-body.near[1]>7);
  assert.deepEqual(pose({...s,locomotion:{...s.locomotion,mode:5}},m,45).far,free);
  assert.deepEqual(wait(s,m,50,46).near,free);
});

test("the pictured hand gives a recoil under descending iron with Mara's lamp wrist free for its handle",async()=>{
  const g=await atTheModel(),m=motion();
  let displaced=0;
  const frozen=g.play.snapshot();
  assert.deepEqual(wait(frozen,m,190).far,free,"a still photograph cannot start the recoil");
  for(let n=191;n<520;n++){
    g.play.tick(1/60);
    const body=pose(g.play.snapshot(),m,n);
    assert.deepEqual(body.near,free,"the working lamp remains at her right hand");
    displaced=Math.max(displaced,body.far[0]-free[0]);
  }
  assert.ok(displaced>13,"her other arm crosses the outline of the coat");
  assert.equal(underIron(frozen,frozen.props[6].y+1),false,"a rising plate does not recall lowering it");
});

test("the shoes stay on the daylight sill and Mara can interrupt the empty-hand gesture with her own heel",async()=>{
  const {play}=await atTheSquare();
  assert.equal(sightLine(play.snapshot()),false,"linen still covers the shoes");
  meet(play);
  const restored=await freshJourney(play.save());
  const s=restored.snapshot(),m=motion();
  const standing=wait({...s,reducedMotion:true},m,41);
  assert.ok(standing.near[0]>24 && standing.lean>.20 && standing.hip[1]>-47);
  assert.equal(s.promptBearer,undefined);
  assert.equal(sightLine({...s,kitchenExtinguished:false}),false);
  assert.deepEqual(pose({...s,readingSole:.2},m,42).near,free);
  meet(restored);
  assert.ok(restored.snapshot().drama.resting,"crouching to read her own heel takes immediate precedence");
  assert.equal(sightLine(restored.snapshot()),false);
});
