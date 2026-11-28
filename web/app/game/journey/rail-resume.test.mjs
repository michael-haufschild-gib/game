import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney } from "../testing/gestures-fixture.mjs";

const scene=24,dt=1/60;
function advanceUntil(play,reached) {
  for(let i=0;i<360&&!reached();i++)play.tick(dt);
  assert.ok(reached(),"the reachable cage rail must carry the walking body");
}
test("closing the theatre on the moving cage rail restores Mara’s palms before her next touch",async()=>{
  const j=await freshJourney({version:1,started:true,scene,machine:[1,1,1,58/82,1],actorX:620});
  const d=j.snapshot().ride,x=d.left+15;
  j.down(x,d.y0,6);j.up(x,d.y0);
  advanceUntil(j,()=>j.wasm.actor_get(4)===6 && j.floorY<408 && j.floorY>d.y0+15);
  const saved=j.save();
  assert.equal(saved.posture.grip,true);
  assert.equal(saved.posture.support,scene+1);
  for(const historical of [false,true]){
    const record=structuredClone(saved);
    if(historical)delete record.posture.support;
    const restarted=await freshJourney(record);
    assert.equal(restarted.wasm.actor_get(4),5);
    assert.equal(restarted.trail.supportScene,scene);
    assert.ok(Math.abs(restarted.floorY-saved.feetY)<.2);
    assert.ok(Math.abs(restarted.wasm.actor_get(7)-d.left)<.1);
    restarted.down(x,d.y0,6);restarted.up(x,d.y0);
    advanceUntil(restarted,()=>restarted.trail.supportScene===scene && Math.abs(restarted.floorY-d.y0)<.3);
  }
});
