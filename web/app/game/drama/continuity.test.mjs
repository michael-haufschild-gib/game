import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../testing/gestures-fixture.mjs";
import { createJourney } from "../journey/journey.js";

function atHand(play, mark) {
  const x=play.snapshot().origin+mark.x;
  play.down(x,mark.y,9);
  play.up(x,mark.y);
  for(let f=0;f<1600 && play.drama.exchange;f++)play.tick(1/60);
  return play.snapshot();
}

async function raisedRow() {
  const row=await enter(6);
  row.move(5,363,350);
  row.wait(2);
  row.move(0,440,373);
  row.inspect(1);
  row.dock(4,1);
  row.wait(1);
  row.dock(2,8);
  row.wait(2);
  row.move(0,697,373);
  row.proof(6);
  return row;
}

test("returning to the same usher after the orchestra changes what he will say before the child, then preserves his opened cuff",async()=>{
  const {play:early}=await enter(2);
  for(let i=0;i<3;i++)atHand(early,early.snapshot().drama.marks[0]);
  assert.ok(early.snapshot().drama.marks.every((m)=>!m.encore));
  const row=await raisedRow();
  const save=row.play.save();
  save.drama=early.save().drama;
  const play=createJourney(row.play.wasm,save,()=>{});
  for(let i=0;i<4;i++)atHand(play,play.snapshot().drama.marks[0]);
  const x=2*960+229;
  play.walk(x,423);
  for(let i=0;i<6600 && Math.abs(play.trail.x-x)>2;i++)play.tick(1/60);
  const before=play.snapshot();
  assert.equal(before.scene,2);
  const cuff=before.drama.marks.find((mark)=>mark.encore==="punch");
  assert.ok(cuff,"The same usher must recognise what happened to his missing tickets");
  assert.match(atHand(play,cuff).narrative,/I punched the rest myself/u);
  const again=createJourney(play.wasm,play.save(),()=>{}).snapshot();
  assert.match(again.narrative,/little circles|small rain/u);
  assert.ok(again.drama.players.some((p)=>p.role==="usher" && p.willing));
  assert.ok(again.drama.marks.every((m)=>m.encore!=="punch"));
});

test("the usher's left-handed fiddler crosses the aisle in Mara's custody and an interrupted delivery resumes at the child's palm",async()=>{
  const {play}=await raisedRow();
  for(let i=0;i<2;i++)atHand(play,play.snapshot().drama.marks[0]);
  const mark=play.snapshot().drama.marks[1];
  const origin=play.snapshot().origin;
  play.down(origin+mark.x,mark.y,7);play.up(origin+mark.x,mark.y);
  for(let i=0;i<1600&&!play.drama.parcel;i++)play.tick(1/60);
  assert.equal(play.drama.parcel?.item,"fiddle");
  play.key("Escape");
  const resumed=createJourney(play.wasm,play.save(),()=>{});
  const room=resumed.snapshot(),waiting=room.drama.marks[0];
  assert.ok(room.drama.objects.some(o=>o.kind==="fiddle"&&o.owner==="mara"));
  assert.equal(waiting.role,"child");
  assert.equal(resumed.drama.book.get(6).length,2);
  const given=atHand(resumed,waiting);
  assert.equal(resumed.drama.parcel,null);
  assert.equal(resumed.drama.memory.gifts.get("fiddle"),"child");
  assert.ok(given.drama.objects.some(o=>o.kind==="fiddle"&&o.owner==="child"));
});
