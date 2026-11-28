import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney } from "../testing/gestures-fixture.mjs";
import { returnLine } from "./house-call.js";

test("the first bronze stroke follows Mara’s return line, then she can take a waiting walking instruction",async()=>{
  const sounds=[];
  const j=await freshJourney(null,e=>{if(e.type==="bell")sounds.push(e);});
  const start=j.snapshot(550);
  assert.equal(start.action.handWorldX,returnLine.x);
  j.start();j.walk(315);
  for(let i=0;i<5;i++)j.tick(1/32);
  const a=j.snapshot();
  assert.equal(sounds.length,0);
  assert.equal(a.actorWorldX,start.actorWorldX);
  assert.ok(a.action.handY>start.action.handY+5);
  assert.equal(a.action.handY,a.houseCall.lineY);
  assert.ok(a.houseCall.shell>0 && a.houseCall.tongue<a.houseCall.shell);
  for(let i=0;i<105;i++)j.tick(1/32);
  assert.equal(sounds.length,1);
  assert.ok(sounds[0].impact>1.6);
  assert.ok(j.trail.x>310);
  assert.equal(j.snapshot().houseCall,undefined);
});

test("a reopened title stroke rings once on the correct side of the collision",async()=>{
  const first=await freshJourney();first.start();first.tick(.1);
  const sounds=[];
  const track=e=>{if(e.type==="bell")sounds.push(e.impact);};
  const before=await freshJourney(first.save(),track);
  assert.ok(before.snapshot().houseCall.shell>0);
  for(let i=0;i<8;i++)before.tick(1/32);
  assert.equal(sounds.length,1);
  const after=await freshJourney(before.save(),track);
  for(let i=0;i<60;i++)after.tick(1/32);
  assert.equal(sounds.length,1);
  assert.equal(after.save().houseCall,undefined);
});
