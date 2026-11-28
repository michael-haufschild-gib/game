import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { by,take } from "../paytube/rehearsal.mjs";
import { atLock,offer,choose } from "./rehearsal.mjs";
test("the ordinary crossing earns no invented reconciliation and an old visit can be played from either bank",async()=>{
  const p=await atLock(),g=by(p,33,102);
  assert.equal(p.wasm.gunwale_read(0),0);
  take(g,3801);g.wait(2);take(g,3802);
  assert.equal(p.wasm.gunwale_read(1),1);
  const s=p.save(),back=await freshJourney(s);
  by(back,32,739);assert.equal(back.wasm.gunwale_read(1),1);
  assert.equal(back.trail.frontier,p.trail.frontier);
  const old=await enter(34);assert.equal(old.play.save().gunwale,undefined);
});
test("equalized heads steady the real rail and keep the opposed choices distinct on a later return",async()=>{
  const p=await atLock(),saved=offer(p);
  for(const which of [1,2]){
    const next=await choose(saved,which);
    const g=by(next,33,81);g.wait(6);
    take(g,3807);assert.equal(next.wasm.gunwale_read(12),1);
    const back=await freshJourney(next.save());
    by(back,32,912).wait(1);
    assert.equal(back.gunwale.snapshot(32).route,which);
    assert.ok(Math.abs(back.gunwale.snapshot(32).slide-(which===1?111:23))<6);
  }
});
