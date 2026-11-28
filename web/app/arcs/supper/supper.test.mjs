import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, dock, id as fitting, move } from "../../game/testing/gestures-fixture.mjs";
import { wrist } from "../../cast/ensemble/movement.js";
import { workPose } from "./pose.js";
import { afterFlood,atBench,cook,lade } from "./rehearsal.mjs";

test("a later kitchen visit delivers the real apron bundle, cooks one bite for each person and keeps the carter’s chipped bowl first",async()=>{
  const {play}=await enter(21);
  const bread=atBench(play,15);
  move(bread,1202,239,346);
  assert.match(play.narrative,/dry crust/);
  cook(play,15,1207);
  const reopened=await freshJourney(play.save());
  assert.ok(reopened.supper.parcel());
  cook(reopened,17,1207);
  assert.match(reopened.narrative,/blue petal/);
  assert.equal(reopened.wasm.supper_read(6),2);
  assert.equal(reopened.supper.parcel(),false);
  const rendered=reopened.snapshot();
  assert.ok(rendered.supper.tasted===3);
  assert.ok(rendered.props.find(p=>p.kind===1221 && !p.visible));
});

test("the open cart spills on the actual grade, then the sealed meal reaches the workers and its embers warm the lock shelter",async()=>{
  let {play}=await enter(32);
  cook(play,15,1207);cook(play,17,1207);
  const table=atBench(play,19);
  move(table,1208,192,299);
  const hill=atBench(play,21);
  dock(hill,1212,1213);
  move(hill,1216,310,353);
  assert.match(play.narrative,/return.*catch trough/);
  assert.equal(play.wasm.supper_read(13),0);
  move(hill,1216,110,352);
  const returned=atBench(play,19);
  dock(returned,1209,1210);
  play=await freshJourney(play.save());
  const crest=atBench(play,21);
  move(crest,1216,310,350);
  crest.inspect(fitting(crest,1217));
  assert.match(play.narrative,/chip against the wall/);
  afterFlood(play,true);
  assert.match(play.narrative,/Dry embers light the lamp/);
});

test("Ada and Giacomo bear two open pans with hands and soles on the same grade and recover an injured stagehand after the flood",async()=>{
  const {play}=await enter(32);
  cook(play,15);cook(play,17);lade(play,false);
  const g=atBench(play,21,86);
  dock(g,1212,1214);
  move(g,1216,310,352);
  assert.match(play.narrative,/which|eye tugs one shoulder/);
  move(g,1215,106+103*play.wasm.supper_read(43),306);
  move(g,1216,178,352);
  const r=play.snapshot();
  assert.ok(r.supper.people[0].feet-r.supper.people[1].feet>5);
  for(const i of [0,1]){
    const body=workPose(r,i), hand=wrist(body);
    assert.ok(Math.hypot(hand.x-r.supper.people[i].handX,hand.y-r.supper.people[i].handY)<.001);
  }
  const restored=await freshJourney(play.save());
  assert.ok(Math.abs(restored.wasm.supper_read(11)-play.wasm.supper_read(11))<.001);
  const end=atBench(restored,21,182);
  move(end,1216,310,352);end.inspect(fitting(end,1217));
  const bank=atBench(restored,32);
  move(bank,1218,265,350);
  assert.equal(restored.wasm.supper_read(14),0);
  afterFlood(restored,false);
  assert.match(restored.narrative,/wet boot knocked Giacomo/);
});

test("an old page below the weighing house stays open without assigning anyone a meal or a rescue", async()=>{
  const {play}=await enter(32);
  const old=play.save();delete old.supper;
  const restored=await freshJourney(old);
  assert.equal(restored.supper.gate(),Infinity);
  assert.equal(restored.wasm.supper_read(13),0);
  assert.equal(restored.snapshot().supper,null);
  const first=await enter(21);
  assert.equal(first.play.supper.gate(),22*960-35);
  const wrong=first.play.save();
  wrong.supper.fields[13]=2;
  const rejected=await freshJourney(wrong);
  assert.equal(rejected.wasm.supper_read(13),0);
  assert.equal(rejected.supper.gate(),22*960-35);
});
