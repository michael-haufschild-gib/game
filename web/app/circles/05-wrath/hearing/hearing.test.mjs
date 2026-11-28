import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk,id as part,move as turn,by as walkToFitting } from "../../../game/testing/gestures-fixture.mjs";
import { boardCompany,bringIntoHearing,outfit,releasePetitioners,until } from "./rehearsal.mjs";
const BASE=30*960;
test("the petitioners' own boat first hides the officer from Remi and then from Ilda, while Ada comes on foot",async()=>{
  const j=releasePetitioners(await enter(30)),w=j.wasm;
  const first=w.hearing_person(0,0)-BASE;
  const g=walkToFitting(j,30,779);
  g.inspect(part(g,2206));
  assert.match(j.narrative,/against each other/u);
  turn(g,2202,810,349);assert.equal(w.hearing_read(17),1);
  turn(g,2200,707,378);
  until(j,()=>w.hearing_read(12)>.72,"The hood must be in the west optical path");
  g.inspect(part(g,2205));
  assert.equal(w.hearing_read(18)&2,2);
  assert.ok(w.hearing_person(0,0)>BASE+first+200);
  assert.equal(j.drama.stage(j,30).players.some(p=>p.role==="ada"),false);
  const saved=j.save(),back=await freshJourney(saved);
  const lower=walkToFitting(back,31,46);
  turn(lower,2201,55.6,404);
  until(back,()=>back.wasm.hearing_read(13)>.72,"The moving hood must reach the other optical path");
  lower.inspect(part(lower,2205));
  assert.ok(back.wasm.hearing_read(18)&8);
  assert.equal(back.wasm.hearing_read(0),1);
  assert.equal(back.trail.gate,31*960+107);
});
test("both hearings take the real lower boarding, preserve the loaded draught through a seated reload and release the original jetty",async()=>{
  const opened=releasePetitioners(await enter(30)).save();
  for(const side of [1,2]){
    const sound=[],j=await freshJourney(opened,e=>sound.push(e));
    outfit(j,side);
    const g=boardCompany(j);
    assert.ok(sound.some(e=>e.type==="hearing"&&e.voice==="boarding"));
    const assembled=j.snapshot().hearing,loaded=assembled.people.filter(p=>p.support===30);
    assert.deepEqual(loaded.map(p=>p.role),side===1?["ada"]:["remi","ilda"]);
    assert.ok(assembled.sink>(side===1?1:5));
    g.inspect(part(g,2206));assert.equal(j.wasm.hearing_read(0),4);
    const back=await freshJourney(j.save());
    const again=walkToFitting(back,31,66);
    assert.deepEqual(back.snapshot().hearing.people.map(p=>p.support),assembled.people.map(p=>p.support));
    bringIntoHearing(back,again,side);
    assert.ok(back.trail.gate>31*960+107);
    physicalWalk(back,31*960+306);physicalWalk(back,30*960+853);
    assert.equal(back.snapshot().hearing.route,side);
    assert.equal(back.snapshot().props.find(p=>p.kind===2203).interactive,false);
    assert.equal(back.wasm.deposition_value(0),0);
  }
});
test("an old working jetty remains open, releases no phantom witnesses and can revisit the original address",async()=>{
  const old=(await enter(31)).play.save();delete old.hearing;
  const j=await freshJourney(old);
  assert.equal(j.hearing.gate(),Infinity);assert.equal(j.wasm.hearing_read(0),0);
  physicalWalk(j,30*960+242);
  const g=walkToFitting(j,30,222);
  assert.ok(g.play.snapshot().drama.players.find(p=>p.role==="ada"));
  assert.deepEqual(j.save().deposition,[0,-1,-1]);
});
