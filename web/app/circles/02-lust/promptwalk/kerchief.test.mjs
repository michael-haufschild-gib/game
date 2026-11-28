import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";

test("Mara can haul the vane away behind the flying scarf and the lover still catches what left its sail",async()=>{
  const g=await enter(7),j=g.play;
  g.move(0,498,247);g.inspect(1);g.grip(0);
  for(let i=0;i<180;i++){
    j.tick(1/60);
    if(j.wasm.meter(8)===2&&g.item(1).x<448&&j.input.action?.held)break;
  }
  assert.equal(j.wasm.meter(8),2);
  assert.ok(j.input.action?.held&&g.item(1).x<448);
  const h=g.item(1).y;
  g.tap(545,350);g.settle(0);
  assert.ok(g.item(1).y>=h-.1);
  g.wait(1);assert.ok(g.item(2).interactive);
  g.proof(2);
});

test("an old patron midway through the opposing current reopens on the same gallery, and can still claim the returning knot",async()=>{
  const j=await freshJourney({version:1,started:true,scene:7,actorX:448,
    machine:[498,247,2,.74,247,0]});
  assert.equal(j.scene,7);
  const g=new Gestures(j,7),rag=g.item(1);
  assert.ok(rag.x>418&&rag.x<421&&rag.y>305&&rag.y<314);
  assert.ok(rag.angle<-.6);
  g.wait(1);g.proof(2);
  const restored=await freshJourney(j.save());
  assert.ok(restored.snapshot().complete);
  assert.equal(restored.snapshot().props[2].interactive,false);
});
