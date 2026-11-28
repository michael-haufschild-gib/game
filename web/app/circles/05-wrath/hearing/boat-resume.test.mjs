import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,move as turn } from "../../../game/testing/gestures-fixture.mjs";
import { boardCompany,outfit,releasePetitioners,until } from "./rehearsal.mjs";

const base=30*960;
function deck(g){
  const d=g.play.snapshot().ride;
  return [(d.left+d.right)/2,(d.y0+d.y1)/2];
}
test("leaving the lower quay aboard Ada's skiff preserves passengers behind the overhead pavement after closing the theatre",async()=>{
  const j=releasePetitioners(await enter(30));
  outfit(j,1);const g=boardCompany(j);
  turn(g,2204,43,381);
  const [keel,y]=deck(g);
  const seat=keel-8;
  g.tap(seat-g.origin,y);
  until(j,()=>j.trail.supportScene===30&&Math.abs(j.trail.x-seat)<1,
    "Mara must reach the inboard side of the purchase before hauling");
  turn(g,2201,45.7,404);
  until(j,()=>j.trail.x>base+750&&j.trail.x<base+832&&j.trail.supportScene===30,
    "The same passenger must travel behind the upper quay");
  const save=j.save();
  assert.equal(save.posture.support,31);
  assert.ok(save.feetY>406);
  for(const legacy of [false,true]){
    const record=structuredClone(save);
    if(legacy){delete record.posture.support;delete record.guide.support;}
    const restored=await freshJourney(record);
    assert.equal(restored.trail.supportScene,30);
    assert.ok(Math.abs(restored.floorY-save.feetY)<1);
    assert.ok(Math.abs(restored.trail.x-save.actorWorldX)<1);
    assert.equal(restored.wasm.guide_get(11),save.guide.support);
    assert.ok(Math.abs(restored.wasm.guide_get(1)-save.guide.feetY)<1);
    restored.tick(1/60);
    assert.ok(restored.floorY>405,"the high pavement must stay above the boarded passenger");
  }
});
