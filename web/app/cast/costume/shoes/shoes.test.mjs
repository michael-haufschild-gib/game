import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";

function offer(j,choose) {
  const room=j.snapshot();
  const m=room.drama.marks.find(choose);
  assert.ok(m,"The player must be able to touch this shoe, hand or lit object");
  j.down(room.origin+m.x,m.y,8);j.up(room.origin+m.x,m.y);
  const e=j.drama.exchange;
  assert.equal(e?.mark.id,m.id);
  return e;
}
function finish(j) {
  for(let frame=0;frame<1800 && j.drama.exchange;frame++)j.tick(1/60);
  assert.equal(j.drama.exchange,null);
  return j.snapshot();
}
const role=name=>m=>m.role===name;
const shoeObjects=state=>state.drama.objects.filter(o=>o.kind==="work-shoe");

test("each real work shoe yields its own packing and the second heel remains filled across a reload",async()=>{
  const {play}=await enter(0),both=shoeObjects(play.snapshot());
  assert.equal(both.length,2);assert.ok(both.every(p=>p.packed));
  const reach=offer(play,role("sill"));
  assert.ok(Math.abs(reach.x-both[0].x)<5 && Math.abs(reach.x-both[1].x)>24);
  const once=finish(play);
  assert.deepEqual(shoeObjects(once).map(s=>s.packed),[false,true]);
  const saved=await freshJourney(play.save());
  const mate=offer(saved,role("sill"));
  assert.ok(Math.abs(mate.x-both[1].x)<5);
  finish(saved);
  assert.ok(shoeObjects(saved.snapshot()).every(s=>!s.packed));
  for(let n=0;n<12;n++)saved.tick(1/60);
  assert.ok(saved.snapshot().drama.turnedFoot>.3,"Mara lifts the damaged sole towards her hand");
  offer(saved,role("silvio"));finish(saved);
  offer(saved,role("sill"));
  const rest=finish(saved);
  assert.ok(shoeObjects(rest).every(s=>s.angle===0));
  assert.ok(!rest.drama.objects.some(p=>p.kind==="packing"&&p.owner==="mara"));
});
test("either call can be read first, only the lifted heel turns, and Rosina recognises the two bills",async()=>{
  for(const sequence of [["red-last","second-last"],["second-last","first-last"]]) {
    const {play}=await enter(1);
    offer(play,role(sequence[0]));
    const one=finish(play).drama;
    assert.deepEqual(one.objects.filter(p=>p.read).map(p=>p.owner),sequence.slice(0,1));
    assert.ok(one.marks.every(m=>m.role!==sequence[0]));
    const j=await freshJourney(play.save());offer(j,role(sequence[1]));finish(j);
    const cast=await enter(9),record=cast.play.save();
    record.drama.scenes.push(...j.save().drama.scenes.filter(s=>s.scene===1));
    const singer=await freshJourney(record);
    offer(singer,role("lover"));
    assert.match(finish(singer).narrative,/Two parts.*One fee/u);
  }
});
test("Ada has the roll before the pair is unwrapped, then Mara turns the card in her own shoe",async()=>{
  const {play}=await enter(63);
  assert.ok(play.snapshot().drama.objects.some(o=>o.kind==="linen-pair"));
  offer(play,role("clerk"));finish(play);
  offer(play,role("ada"));finish(play);
  assert.equal(shoeObjects(play.snapshot()).length,0);
  const {origin,drama}=play.snapshot(),cloth=drama.objects.find(o=>o.kind==="linen-pair");
  const x=origin+cloth.x+24,y=cloth.y-3;
  assert.equal(play.drama.hit(play,x+6,y+26,4),null,"unpainted stone has no linen contact");
  play.down(x,y,4);play.up(x,y);
  assert.equal(play.drama.exchange?.mark.role,"sill","the toe of the visible parcel leads Mara to its knot");
  finish(play);
  assert.equal(shoeObjects(play.snapshot()).length,2);
  const j=await freshJourney(play.save()),before=j.trail.x;
  const turn=offer(j,m=>m.personal);
  assert.equal(turn.stance,before);
  const rest=finish(j);
  assert.ok(Math.abs(j.trail.x-before)<1 && rest.drama.resting);
  assert.equal(j.drama.memory.gifts.get("packing"),"mara");
});
