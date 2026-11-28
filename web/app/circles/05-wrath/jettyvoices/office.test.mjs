import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney,Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { gunwale } from "./acting.js";
import { gate,ironAt,lip } from "./bronze.js";
import { jettyScore } from "./music.js";
import { earshot } from "./position.js";
import { launch,mark,perform } from "./rehearsal.mjs";
const base=34*960;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test("Mara meets Neri at the real turned gunwale and the other shore takes his answer at its own mouths",async()=>{
  const g=await launch(),j=g.play,hand=mark(g,1),rim=gunwale(j.wasm);
  assert.ok(dist([hand.x+5,hand.y-5],rim)<9);
  const before=j.snapshot();perform(g,1);const onset=j.snapshot();
  assert.equal(jettyScore(onset,before),"hold");
  assert.ok(dist(onset.jettySong.sources.spoon,[base+rim[0],rim[1]])<2);
  assert.ok(dist([onset.action.handWorldX+5,onset.action.handY-5],onset.jettySong.sources.spoon)<.25);
  assert.ok(onset.jettySong.notes.some(n=>n.role==="spoon"));
  const roles=new Set(),pitches=[];
  for(let i=0;i<340;i++){
    j.tick(1/60);const s=j.snapshot(),a=s.jettySong;
    for(const n of a.notes.filter(n=>n.hz)){
      const p=a.sources[n.role],hear=earshot(n,p,[p[0]+80,p[1]]);
      assert.ok(hear.pan<0&&earshot(n,p,[p[0]-80,p[1]]).pan>0);
      if(n.role==="neri"&&pitches.at(-1)!==n.hz)pitches.push(n.hz);
      if(a.throats[n.role]>.6)roles.add(n.role);
    }
  }
  assert.deepEqual([...roles].sort(),["ada","caulker","neri","washer"]);
  assert.deepEqual(pitches,[220,261.626,246.942]);
  const s=j.snapshot().jettySong;
  assert.ok(s.sources.neri[0]-s.sources.washer[0]>180&&s.sources.ada[0]-s.sources.caulker[0]>210);
});

test("a stored answer keeps its place and a single city stroke silences both banks while its decay crosses the actual gate",async()=>{
  const g=await launch(),j=g.play;perform(g,1);g.wait(1.71);
  const saved=j.save(),again=await freshJourney(saved);
  assert.deepEqual(again.jettyvoices.save(),saved.jettyvoices);
  assert.ok(again.snapshot().jettySong.notes.every(n=>n.role!=="spoon"));
  perform(g,2);const struck=j.snapshot().jettySong;
  assert.equal(struck.notes.length,1);assert.equal(struck.notes[0].role,"tongue");
  assert.ok(Object.values(struck.throats).every(p=>p===0));
  const first=struck.sources.tongue;
  g.wait(.27);const decay=j.snapshot().jettySong;
  assert.ok(dist(first,decay.sources.tongue)>3);
  assert.deepEqual(decay.sources.tongue,lip(decay));assert.ok(ironAt(decay)[0]>0);
  const resumed=await freshJourney(j.save());
  assert.ok(resumed.snapshot().jettySong.notes[0].age>.23);
  physicalWalk(resumed,35*960+25);
  const far=resumed.snapshot();assert.equal(far.scene,35);
  assert.ok(far.jettySong.notes.every(n=>n.role==="tongue"));
  const historical=j.save();delete historical.jettyvoices;
  const former=await freshJourney(historical);const quiet=former.snapshot().jettySong;
  assert.equal(quiet.notes.length,0);assert.equal(quiet.beat,3);
  assert.deepEqual(ironAt(quiet),[0,0]);assert.ok(j.drama.finished(34));
  assert.ok(Math.abs(quiet.sources.tongue[0]-gate[0])<.1);
});

test("an old record saved between the married couple's two gestures can resume their voices without repeating the spoon strike",async()=>{
  const g=await launch();perform(g,1);g.wait(.31);
  const old=g.play.save();delete old.jettyvoices;
  const legacy=await freshJourney(old);legacy.tick(.1);
  assert.ok(!legacy.snapshot().jettySong.notes.some(n=>n.role==="spoon"));
  for(let i=0;i<5;i++)legacy.tick(.07);
  const sound=legacy.snapshot().jettySong;
  assert.ok(sound.throats.neri>.5&&sound.notes.some(n=>n.hz===220));
  const bad={...old,jettyvoices:{version:1,beat:3,age:0,struck:true}};
  const repaired=await freshJourney(bad);repaired.tick(.1);
  assert.deepEqual(repaired.snapshot().jettySong.notes,[]);
  assert.equal(repaired.jettyvoices.save().beat,2);
});

test("only touching Neri's waiting spoon back in the kitchen recalls the complete score",async()=>{
  const river=await launch();perform(river,1);perform(river,2);
  const record=river.play.save();
  record.drama.scenes.push({scene:16,choices:[0,0,0]});
  record.actorWorldX=16*960+220;record.cameraX=record.actorWorldX;record.feetY=423;
  const j=await freshJourney(record),g=new Gestures(j,16),before=j.snapshot();
  const hand=before.drama.marks.find(m=>m.encore==="spoon-tune");
  assert.ok(hand&&jettyScore(before,null)===null);
  g.tap(hand.x,hand.y);
  for(let i=0;i<1200&&!j.drama.visits.has("spoon-tune");i++)j.tick(1/60);
  const recalled=j.snapshot();
  assert.equal(jettyScore(recalled,before),"encore");assert.equal(jettyScore(recalled,recalled),null);
  const restored=await freshJourney(j.save());
  assert.equal(jettyScore(restored.snapshot(),null),null);
  assert.ok(restored.snapshot().drama.marks.every(m=>m.encore!=="spoon-tune"));
});
