import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { foldedPaperSound } from "./sound.js";

function listen(j){
  const tick=j.tick.bind(j),read=foldedPaperSound(),cues=[];
  let count=0,last=j.snapshot();
  j.tick=dt=>{
    tick(dt);count++;
    if(count%5)return;
    const now=j.snapshot();
    read(now,last,(name,gain,x)=>cues.push({name,gain,x}));last=now;
  };
  return cues;
}
test("a dry buckle and a wet lift sound at the working corner, and Mara still needs both ink trials",async()=>{
  const g=await enter(51),j=g.play,cues=listen(j);
  g.dock(2,4);g.wait(.8);
  assert.match(j.narrative,/both sheets buckled/iu);
  assert.ok(j.snapshot().forgedInk.peel<.02 && !g.item(3).interactive);
  g.move(6,674,380);g.wait(3);
  const fed=j.snapshot().forgedInk;
  assert.ok(fed.wet>.9 && fed.padAtMaster && fed.padWater<.56);
  g.dock(2,4);
  assert.ok(j.snapshot().forgedInk.pinned && !g.item(3).interactive);
  assert.deepEqual(cues.map(c=>c.name),["folio/buckle","folio/lift"]);
  assert.ok(cues.every(c=>c.x>g.origin+631 && c.x<g.origin+675));
  g.move(1,515,336);g.move(0,432,336);g.wait(3);g.proof(3);
  const copy=await freshJourney(j.save());
  assert.equal(copy.snapshot().forgedInk.peel,1);
  assert.match(copy.narrative,/fish.*cross.*straight stroke/u);
});
