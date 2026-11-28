import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../testing/gestures-fixture.mjs";
import { createJourney } from "./journey.js";

test("the guide walks back on his own feet to an authored rendezvous and only then occupies Silvio’s speaking pose",async()=>{
  const {play}=await enter(9);
  const start=play.snapshot();
  assert.ok(start.companion);
  assert.equal(start.drama.players.some((p)=>p.role==="silvio"),false);
  const previous=play.trail.x;
  let x=start.companion.worldX;
  let seated;
  for(let i=0;i<700;i++){
    play.tick(1/60);
    const state=play.snapshot();
    if(state.drama.pinnedGuide){seated=state;break;}
    assert.ok(Math.abs(state.companion.worldX-x)<4,"Silvio jumped to his speaking mark");
    x=state.companion.worldX;
  }
  assert.ok(seated.drama.players.some((p)=>p.role==="silvio"));
  assert.equal(seated.companion,null);
  assert.equal(play.trail.x,previous);
  const again=createJourney(play.wasm,play.save(),()=>{}).snapshot();
  assert.equal(again.drama.pinnedGuide,true);
});
test("a legacy checkpoint below the burned book leaves Mara alone in the wood even while she walks",async()=>{
  const {play}=await enter(44);
  const saved=play.save().guide.worldX;
  assert.equal(Math.floor(saved/960),41);
  play.walk(44*960+600);
  for(let i=0;i<240;i++)play.tick(1/60);
  const after=play.snapshot();
  assert.ok(after.actorX>540);
  assert.equal(after.companion,null);
  assert.equal(play.save().guide.worldX,saved);
  assert.ok(after.locations.every((s)=>!s.drama.players.some((p)=>p.role==="silvio")));
});
