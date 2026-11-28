import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk,by,dock,id,move,take } from "../../../game/testing/gestures-fixture.mjs";
import { paidRail,returnToLanding } from "./fixture.mjs";
import { rake,repayWick,witness } from "./rehearsal.mjs";

test("from the real private sorter one star cut pays the wick while the relief seat and guarantee stay untouched",async()=>{
  const pay=await paidRail(),far=26*960+254;
  assert.equal(pay.paytube.gate(),far);
  const prior=pay.reliefseat.save();
  repayWick(pay);physicalWalk(pay,far+55);
  assert.equal(pay.paytube.gate(),Infinity);
  assert.deepEqual(pay.reliefseat.save(),prior);
  const back=await freshJourney(pay.save());
  assert.equal(back.wasm.paytube_get(4),1);
  const g=by(back,26,60);assert.equal(g.play.snapshot().props.find(p=>p.kind===2700).visible,false);
});
test("the felt can catch the one dispatched rim, survive an interrupted take, and preserve both isolated marks on resumption",async()=>{
  const pay=await paidRail();
  const far=by(pay,26,43);dock(far,2703,2707);
  const west=by(pay,25,703);dock(west,2700,2702);
  const blocked=by(pay,26,41);blocked.wait(2);
  assert.equal(pay.wasm.paytube_get(22),5);
  blocked.grip(id(blocked,2703));pay.cancel();
  const back=await freshJourney(pay.save()),near=by(back,26,41);
  assert.equal(back.wasm.paytube_get(22),5);
  dock(near,2703,2705);near.wait(3.5);
  dock(near,2700,2704);near.wait(6.7);
  assert.equal(back.wasm.paytube_get(2)&3,1);
  rake(near,2706);
  take(near,2708);assert.equal(back.wasm.paytube_get(3),1);
});
test("a bare candle really crosses the draught, comes back cold to the pilot, and its hood lets Sera carry the reservation light",async()=>{
  const pay=await paidRail(),far=witness(pay);
  dock(far,2709,2708);
  assert.ok(pay.wasm.paytube_get(6)<.45);
  assert.equal(pay.wasm.paytube_get(4),0);
  const back=await freshJourney(pay.save()),g=by(back,26,180);
  dock(g,2709,2711);dock(g,2710,2709);dock(g,2709,2708);
  assert.equal(back.wasm.paytube_get(4),2);
  assert.equal(back.wasm.paytube_get(22),2);
});
test("a historical crossing keeps its passage yet leaves both women's testimony and the debtor's hand empty",async()=>{
  const first=await enter(26);
  assert.equal(first.play.paytube.gate(),Infinity);
  assert.equal(first.play.wasm.paytube_get(4),0);
  const old=await enter(29);const data=old.play.save();delete data.paytube;
  const back=await freshJourney(data);
  assert.equal(back.paytube.gate(),Infinity);
  assert.equal(back.wasm.paytube_get(3),0);
  assert.equal(back.wasm.paytube_get(4),0);
  const at=back.snapshot();assert.equal(at.paytube.landing,0);
});
test("Sera's two remedies travel through the genuine return route and put a waiting miller's feet on the lower stair",async()=>{
  for(const candle of [false,true]){
    const g=await returnToLanding(candle),f=g.play.wasm.paytube_get;
    assert.equal(f(8),1);assert.equal(f(29),0);
    if(candle)move(g,2712,754,379);
    else {take(g,2712);assert.equal(f(10),0);dock(g,2714,2712);}
    assert.equal(f(10),1);
    g.wait(.45);const at=f(29);
    const back=await freshJourney(g.play.save());assert.equal(back.wasm.paytube_get(29),at);
    by(back,29,738).wait(7);
    assert.equal(back.wasm.paytube_get(29),1);
  }
});
