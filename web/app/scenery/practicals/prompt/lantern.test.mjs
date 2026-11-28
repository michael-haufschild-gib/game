import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { reconstructSignal } from "./rehearsal.mjs";
import { boards } from "../../../circles/07-violence/woodland/walk.mjs";
import { touchBoard } from "../../../circles/07-violence/boardends/rehearsal.mjs";

function reach(play,role) {
  const {origin,drama}=play.snapshot();
  const m=drama.marks.find(mark=>mark.role===role);
  assert.ok(m,"The next palm or support must be within reach in this scene");
  play.down(origin+m.x,m.y,7);
  play.up(origin+m.x,m.y);
  assert.equal(play.drama.exchange?.mark.role,role);
}
function until(play,condition) {
  for(let i=0;i<2400 && !condition();i++)play.tick(1/60);
  assert.ok(condition(),"The reach must complete while the target and its bearer are present");
}
function lampAt(play) {
  const room=play.snapshot();
  const places=room.locations.filter(r=>r.promptBearer||r.promptAt);
  assert.equal(places.length,1,"A camera straddling two rooms must still see a single candle");
  assert.ok(!room.drama.objects.some(o=>o.kind==="lamp"),"The general array of parcels would paint a second lamp");
  return places[0];
}
test("Silvio puts one lamp into Mara’s hand and the interrupted delivery resumes at the waiting book",async()=>{
  const bell=await enter(41);
  reconstructSignal(bell);
  const play=bell.play;
  reach(play,"clerk");until(play,()=>!play.drama.exchange);
  assert.equal(lampAt(play).promptBearer,"silvio");
  reach(play,"silvio");until(play,()=>play.drama.parcel);
  const source=play.trail.x;
  assert.ok(lampAt(play).promptAt,"The wire handle follows the withdrawing wrist");
  play.key("Escape");
  const restored=await freshJourney(play.save());
  assert.equal(restored.drama.parcel?.item,"lamp");
  assert.equal(lampAt(restored).promptBearer,"mara");
  reach(restored,"sill");until(restored,()=>!restored.drama.exchange);
  const room=lampAt(restored);
  const sill=room.drama.players.find(p=>p.role==="sill");
  assert.deepEqual(room.promptAt,{x:sill.touchX,y:sill.reachY});
  assert.ok(restored.trail.x-source>23,"Mara has to carry the glass across the gap between hands");
  reach(restored,"sill");until(restored,()=>!restored.drama.exchange);
  assert.equal(restored.drama.memory.gifts.get("lamp"),"mara");
  physicalWalk(restored,42*960+120);
  const outside=await freshJourney(restored.save());
  assert.equal(lampAt(outside).promptBearer,"mara");
  physicalWalk(outside,41*960+822);
  assert.equal(lampAt(outside).promptBearer,"mara","Silvio must still have empty hands on Mara’s return");
});

// Once the sill's crossing is open, the girl hands Mara the cut boards: the
// first thing she is given after the lamp. Only the earned crossing lets her take them.
function takeLaterPossession(bell) {
  boards(bell);
  const play=bell.play;
  const given=()=>[...play.drama.memory.gifts].some(([item,role])=>role==="mara" && item!=="lamp");
  for(let turn=0;turn<12 && !given();turn++)touchBoard(play);
  assert.ok(given(),"The girl must hand Mara the boards across the cut");
  return play.save();
}
test("a later possession leaves the candle lit until Mara actually puts its bail on the press",async()=>{
  const saved=takeLaterPossession(await enter(48));
  saved.drama.scenes.push({scene:41,choices:[0,0,0]});
  const play=await freshJourney(saved);
  assert.equal(lampAt(play).promptBearer,"mara");
  const room=play.snapshot();
  assert.equal(room.action?.mode,"carry","Mara must be carrying the girl’s boards");
  const hand={x:room.action.handWorldX-room.origin,y:room.action.handY};
  for(const board of room.drama.boardWorks.items){
    assert.ok(Math.hypot(board.x-hand.x,board.y-hand.y)<10,"Both boards must lie in her carrying hand beside the lamp: "+JSON.stringify({board,hand}));
  }
  const keeper=await enter(61);
  assert.equal(lampAt(keeper.play).promptBearer,"mara");
  keeper.inspect(8);
  assert.equal(keeper.play.wasm.meter(9),1);
  const hung=await freshJourney(keeper.play.save());
  assert.ok(hung.snapshot().locations.every(r=>!r.promptBearer && !r.promptAt));
  keeper.inspect(8);
  assert.equal(lampAt(keeper.play).promptBearer,"mara");
  const oldPassage=await enter(62);
  assert.ok(oldPassage.play.snapshot().locations.every(r=>!r.promptBearer && !r.promptAt));
  physicalWalk(oldPassage.play,61*960+650);
  assert.equal(oldPassage.play.snapshot().kitchenExtinguished,true);
  assert.equal(oldPassage.play.wasm.meter(9),1);
});
