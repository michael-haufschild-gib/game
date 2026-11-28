import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { actorPose } from "../../../cast/company/actor-pose.js";
import { armPins } from "../../../cast/company/arms.js";

function atLantern(room,motion,t,dt=1/60){
  const p=room.companion;
  assert.ok(p&&room.promptBearer==="silvio","the lantern has followed its own travelling bearer");
  const s={...room,actorX:p.x,actorWorldX:p.worldX,floorY:p.feetY,facing:p.facing,
    locomotion:p,action:p.action,carriesLight:true,time:t,dt};
  const body=actorPose(s,motion);
  const far=armPins(s,body,motion,true,"silvio"),near=armPins(s,body,motion,false,"silvio");
  return {body,far,near,facing:p.facing};
}
// A hand holds a point when its wrist sits on it to well within a pixel.
// The far wrist is interpolated towards the brim, so it is not bit-identical.
function assertHolds(wrist,point,message){
  assert.ok(Math.hypot(wrist[0]-point[0],wrist[1]-point[1])<1e-8,message);
}
function settle(room,motion){
  let pose;
  for(let i=0;i<65;i++)pose=atLantern(room,motion,i/60);
  return pose;
}
test("Silvio keeps his near hand on the bail and shelters the flame with his original cap from either side of the cross-draught",async()=>{
  const g=await enter(36),o=36*960;
  physicalWalk(g.play,o+627);g.wait(4);
  const position=g.play.snapshot().companion?.x;
  assert.ok(position>490&&position<655);
  const motion={distance:0,moving:0,sitting:0};
  const open=settle(g.play.snapshot(),motion);
  assert.equal(open.body.windCap?.lift,1);
  assert.deepEqual(open.near.wrist,open.body.lamp.point);
  assertHolds(open.far.wrist,open.body.windCap.hand,"his far hand holds the brim beside the wick");
  assert.ok((open.body.windCap.center[0]-open.body.lamp.point[0])*open.facing>4);
  g.move(2,687,365);g.move(0,603,217);physicalWalk(g.play,o+627);g.wait(4);
  const clear=settle(g.play.snapshot(),motion);
  assert.ok((clear.body.windCap.center[0]-clear.body.lamp.point[0])*clear.facing<-4);
  assert.deepEqual(clear.near.wrist,clear.body.lamp.point);
  g.move(0,603,266);physicalWalk(g.play,o+627);g.wait(4);
  const rest=settle(g.play.snapshot(),motion);
  assert.equal(rest.body.windCap,undefined);
  assert.notDeepEqual(rest.far.wrist,open.far.wrist);
});

test("returning halfway through Silvio's reach preserves his grip on the brim and the hand under the lantern's weight",async()=>{
  const g=await enter(36);
  physicalWalk(g.play,g.origin+627);g.wait(4);
  const motion={distance:0,moving:0,sitting:0},room=g.play.snapshot();
  let working;
  for(let i=0;i<27;i++)working=atLantern(room,motion,i/60);
  const lift=working.body.windCap.lift;
  assert.ok(lift>0 && lift<1);
  const reopened=await freshJourney(g.play.save()),returned=reopened.snapshot();
  const next={distance:0,moving:0,sitting:0};
  const first=atLantern(returned,next,0,0);
  assert.equal(first.body.windCap.lift,lift);
  assertHolds(first.far.wrist,first.body.windCap.hand,"the reopened reach keeps its grip on the brim");
  assert.deepEqual(first.near.wrist,first.body.lamp.point);
  for(let i=1;i<=5;i++){
    const after=atLantern(returned,next,i/60),expected=atLantern(room,motion,(26+i)/60);
    assert.equal(after.body.windCap.lift,expected.body.windCap.lift);
  }
  const raised=atLantern({...returned,reducedMotion:true},next,1);
  assert.equal(raised.body.windCap.lift,1);
  const still=await freshJourney(reopened.save());
  assert.equal(atLantern({...still.snapshot(),reducedMotion:true},next,0,0).body.windCap.lift,1);
  const quiet=atLantern({...returned,scene:35,reducedMotion:true},next,2);
  assert.equal(quiet.body.windCap,undefined,"the windbreak lowers on the dry side of the chapel wall");
});
