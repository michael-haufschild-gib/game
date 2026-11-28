import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { by,id,take } from "../paytube/rehearsal.mjs";
import { dress,findWashing,reachSink,shareCuff } from "./rehearsal.mjs";

test("the two women inherit no fictitious cane from a historical crossing; a damaged future outcome cannot open their winter work",async()=>{
  const g=await enter(57),old=g.play.save(),world=37*960+813;
  const saved={...old,actorWorldX:world,feetY:423,lastshirt:{version:1,fields:[0,1,2,1,2,0,...Array(15).fill(0)]}};
  const recovered=await freshJourney(saved);recovered.tick(1/30);
  assert.equal(recovered.lastshirt.snapshot(37),null);
  assert.equal(recovered.lastshirt.snapshot(56),null);
  assert.equal(recovered.trail.frontier,g.play.trail.frontier);
});
test("the cuff yields to another hand, keeps two people on their own feet at the joins, and one garment can find either use",async()=>{
  const play=await findWashing(2);shareCuff(play);
  by(play,38,42);const group=play.lastshirt.snapshot(38);
  assert.ok(group.people[0].x<38*960 && group.cuff[0]>38*960);
  const next=await freshJourney(play.save());next.tick(1/60);
  assert.equal(next.wasm.shirt_read(0),1);
  assert.ok(Math.abs(next.wasm.shirt_person(1,0)-group.people[1].x)<3);
  const g=by(next,38,334);const mark=g.item(0);
  g.grip(mark.id);
  for(let step=0;step<600 && next.wasm.shirt_read(0);step++)next.tick(1/60);
  assert.equal(next.wasm.shirt_read(0),0,"Lena receives the actual cuff when Mara takes up the existing apparatus");
  next.key("Escape");g.settle(mark.id);g.wait(.7);
  const x=next.wasm.shirt_read(20)-38*960;
  take(by(next,38,x-20),3500);reachSink(next);
  const choice=next.save();
  for(const ending of [1,2]){
    const after=await freshJourney(choice);dress(after,ending);
    const late=await freshJourney({...after.save(),actorWorldX:56*960+714,feetY:423});
    const bank=by(late,56,720);take(bank,3503+ending);bank.wait(2);
    assert.equal(late.wasm.shirt_read(4),1);
    const reopened=await freshJourney(late.save());reopened.tick(1/60);
    const winter=reopened.lastshirt.snapshot(56);
    assert.equal(winter.route,ending);assert.equal(winter.visits,1);
    assert.ok(bank.item(id(bank,3503+ending)).interactive);
  }
});
