import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { firstScore,threadDrum } from "./drum-rehearsal.mjs";

function sounds(events){return events.filter(e=>e.type==="promptwalk").map(e=>e.voice);}
test("Mara carries her two papers through the sails and wedding, then plays either mouth apart before naming the copyist",async()=>{
  const issued=await firstScore(852),events=[];
  const j=await freshJourney(issued.play.save(),e=>events.push(e));
  const g=new Gestures(j,13),p=j.snapshot().promptwalk;
  assert.equal(p.source,1);
  assert.equal(p.upper[27],0);assert.ok(p.lower[27]>.50&&p.lower[33]>.4);
  g.dock(0,7);g.inspect(4);g.wait(2.1);
  assert.deepEqual(sounds(events),["hinge","knock"]);
  assert.equal(g.item(5).interactive,false);
  events.length=0;g.dock(0,6);g.dock(3,8);g.inspect(4);g.wait(2.1);
  assert.deepEqual(sounds(events),["stroke","stroke","knock"]);
  assert.equal(g.item(5).interactive,false);
  events.length=0;g.dock(3,9);g.inspect(4);g.wait(2.1);
  assert.deepEqual(sounds(events),["knock","stroke","stroke"]);
  assert.equal(events.filter(e=>e.voice==="stroke")[0].worldX,13*960+441);
  assert.equal(j.snapshot().complete,false);
  g.proof(5);assert.match(j.snapshot().narrative,/Verri/u);
});

test("a former visitor can hear the house copy without being assigned anybody’s cuff or paper",async()=>{
  const g=await enter(13),events=[];
  const saved=g.play.save();delete saved.promptwalk;
  const old=await freshJourney(saved,e=>events.push(e)),press=threadDrum(old);
  assert.equal(old.snapshot().promptwalk.source,2);
  assert.equal(old.wasm.promptwalk_read(11),0);
  assert.equal(old.wasm.promptwalk_mark(1,27),0);
  press.inspect(4);press.wait(2.1);
  assert.deepEqual(sounds(events),["knock","stroke","stroke"]);
  press.proof(5);
  const reopened=await freshJourney(old.save());
  assert.ok(reopened.snapshot().complete);
  assert.equal(reopened.wasm.promptwalk_read(11),0);
});
