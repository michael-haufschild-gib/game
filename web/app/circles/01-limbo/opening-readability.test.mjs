import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney } from "../../game/testing/gestures-fixture.mjs";

test("Mara can find why the stair pin misses, see it take the load, and distinguish a tread below or above the landing",async()=>{
  const g=await enter(2);
  g.inspect(5);
  assert.match(g.play.narrative,/socket travels with the middle tread, well above/);
  g.dock(0,2);g.wait(1);
  assert.match(g.play.narrative,/stops short/);
  g.move(0,284,408);g.dock(1,2);g.wait(2);
  g.inspect(5);
  assert.equal(g.item(5).state,2);
  assert.match(g.play.narrative,/tooth seats/);
  g.inspect(6);
  assert.match(g.play.narrative,/below the lip/);
  g.dock(0,3);g.wait(2);
  assert.ok(g.item(6).interactive);
  // A heavier load can overshoot even after the main line has been secured.
  g.move(0,284,408);g.dock(1,3);g.wait(2);g.inspect(6);
  assert.equal(g.item(6).interactive,false);
  assert.match(g.play.narrative,/above the lip/);
});

test("an inaccessible light sends Mara to feel the closed wicket and a new walking intention cancels the reach",async()=>{
  const play=await freshJourney();play.start();
  const gate=play.trail.gate;
  const ask=()=>{play.down(gate+250,235,12);play.up(gate+250,235);};
  ask();
  assert.ok(play.trail.x<gate-100);
  assert.doesNotMatch(play.narrative,/wicket has dropped/);
  play.walk(220);
  for(let i=0;i<45;i++)play.tick(1/30);
  assert.equal(play.requestedCrossing,null);
  assert.doesNotMatch(play.narrative,/wicket has dropped/);
  ask();
  let touched=false;
  for(let i=0;i<500 && !touched;i++){
    play.tick(1/30);
    const s=play.snapshot();
    touched=s.action?.mode==="inspect" && s.action.contacted===true;
    if(touched)assert.ok(Math.abs(s.action.handWorldX-(gate+7))<1);
  }
  assert.ok(touched);
  assert.match(play.narrative,/wicket has dropped/);
  assert.ok(play.playtest().rooms[0].clues.includes("felt-crossing"));
});
