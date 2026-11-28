import assert from "node:assert/strict";
import test from "node:test";
import { readyRack } from "../../../circles/08-fraud/apparatus/rack-rehearsal.mjs";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";

const hats=frame=>frame.drama.objects.filter(o=>o.kind==="hat");
test("Silvio takes up the clean-paper rack with both sleeves rolled, including when rejoining from an older save",async()=>{
  const g=await enter(55);readyRack(g);
  reach(g.play,"child");
  assert.equal(reach(g.play,"child").wardrobe.rolledOther,false);
  const took=reach(g.play,"silvio");
  assert.match(took.narrative,/both sleeves/);
  assert.ok(took.wardrobe.rolled && took.wardrobe.rolledOther);
  const reopened=await freshJourney(g.play.save());
  assert.ok(reopened.snapshot().wardrobe.rolledOther && reopened.snapshot().wardrobe.rolled);
});
function reach(j,role) {
  const room=j.snapshot(),mark=room.drama.marks.find(m=>m.role===role);
  assert.ok(mark,"An actual reachable person's hand is offered to Mara");
  j.down(room.origin+mark.x,mark.y,7);j.up(room.origin+mark.x,mark.y);
  assert.equal(j.drama.exchange?.mark.id,mark.id);
  for(let i=0;i<1800 && j.drama.exchange;i++)j.tick(1/60);
  assert.equal(j.drama.exchange,null);
  return j.snapshot();
}
test("after hearing his own young laugh Silvio holds the cap until the woman has finished speaking",async()=>{
  const {play}=await enter(9);
  reach(play,"lover");
  const heard=reach(play,"silvio");
  assert.match(heard.narrative,/seventeen/);
  assert.equal(heard.wardrobe.held,1);
  assert.deepEqual(hats(heard),[]);
  const returned=await freshJourney(play.save());
  assert.equal(returned.snapshot().wardrobe.held,1);
  const quiet=reach(returned,"lover");
  assert.equal(quiet.wardrobe.held,0);
});
test("the same embroidered cap can leave the clerk’s counter on Silvio’s head or stay with the clerk",async()=>{
  const {play}=await enter(37);reach(play,"clerk");
  const before=play.snapshot();
  assert.equal(before.wardrobe.owner,"silvio");assert.equal(hats(before).length,0);
  const borrowed=reach(play,"silvio");
  assert.equal(borrowed.wardrobe.owner,"mara");
  assert.deepEqual(hats(borrowed).map(p=>p.owner),["mara"]);
  for(const keeper of ["clerk","silvio"]) {
    const j=await freshJourney(play.save()),given=reach(j,keeper);
    assert.equal(given.wardrobe.owner,keeper);
    assert.deepEqual(hats(given).map(o=>o.owner),keeper==="clerk"?["clerk"]:[]);
    const again=await freshJourney(j.save());
    physicalWalk(again,37*960+730);
    assert.equal(again.snapshot().wardrobe.back,keeper==="silvio");
    const hat=hats(again.snapshot())[0];
    if(keeper==="clerk")assert.deepEqual([hat.x,hat.y],[80,370],"the original deposit stays at the clerk's book");
    else assert.equal(hat,undefined);
  }
});
