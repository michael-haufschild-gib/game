import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, physicalWalk } from "../../game/testing/gestures-fixture.mjs";

async function printShop(keeper) {
  const later=(await enter(56)).play.save();
  later.sightFan=[55/70,55/50,keeper];
  // Both witnesses have read the two corrected names at the rack already.
  later.drama.scenes.push({scene:55,choices:[0,0]});
  const play=await freshJourney(later);
  physicalWalk(play,55*960+861);
  return play;
}

function meet(play,mark) {
  const x=55*960+mark.x;
  play.down(x,mark.y,5);
  play.up(x,mark.y);
  assert.ok(play.drama.exchange);
  for(let i=0;i<8000 && play.drama.exchange;i++) play.tick(1/60);
  assert.equal(play.drama.exchange,null);
}

test("the clerk comes in person to confront Silvio when his seal was laid over the two bearings",async()=>{
  const play=await printShop(1);
  const mark=play.snapshot().drama.marks.find((m)=>m.id==="copy.2.0");
  assert.equal(mark.role,"clerk");
  assert.ok(play.snapshot().drama.players.some((p)=>p.role==="clerk" && p.active));
  meet(play,mark);
  assert.match(play.narrative,/You wrote down what I told you/);
  const restored=await freshJourney(play.save());
  assert.equal(restored.narrative,play.narrative);
});

test("Mara keeps the clerk outside the conversation when she retained her own fly-loft tape",async()=>{
  const play=await printShop(2);
  const mark=play.snapshot().drama.marks.find((m)=>m.id==="copy.2.0");
  assert.equal(mark.role,"silvio");
  assert.ok(!play.snapshot().drama.players.some((p)=>p.role==="clerk"));
  meet(play,mark);
  assert.match(play.narrative,/They can ask both/);
  assert.equal(play.save().sightFan[2],2);
});

test("damage to the desk bearing keeps the gallery angle and leaves the survey open to correction",async()=>{
  const saved=(await enter(41)).play.save();
  saved.sightFan=[1.37,900,1];
  const play=await freshJourney(saved);
  assert.ok(Math.abs(play.wasm.sight_fan(0)-1.37)<0.001);
  assert.equal(play.wasm.sight_fan(1),-1);
  assert.equal(play.wasm.sight_fan(2),0);
  assert.equal(play.wasm.sight_fan(3),-1);
});
