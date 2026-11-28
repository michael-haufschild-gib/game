import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { by,dock,move,take } from "../paytube/rehearsal.mjs";
import { bench,correction,matchEnds,stubs } from "./rehearsal.mjs";
import { field } from "./fields.js";

function pairedEditions(g){
  g.dock(0,8);g.move(1,508,374);g.inspect(2);g.move(4,657,405);
  g.move(4,657,328);g.move(3,459,331);g.move(4,657,405);g.proof(5);
}
test("paired presses print an elegant false address until the people at both real doors expose the two incompatible edges",async()=>{
  const g=await enter(54),j=g.play;
  pairedEditions(g);
  assert.equal(j.twoDoors.gate(),54*960+941);
  const red=by(j,53,844);dock(red,3201,3202);
  assert.equal(j.wasm.door_read(field.marks),0);assert.equal(j.wasm.door_read(field.failure),1);
  stubs(j);const press=bench(j);
  move(press,3207,836,348);
  assert.equal(j.wasm.door_read(field.peel),0);
  const events=[],again=await freshJourney(j.save(),e=>events.push(e));
  const q=by(again,54,803);move(q,3206,803,400);move(q,3207,836,348);q.wait(.3);
  const voices=events.filter(e=>e.type==="twodoors"&&e.voice==="seam");
  assert.equal(voices.length,1);assert.ok(Math.abs(voices[0].worldX-(54*960+810))<95);
  take(q,3210);assert.equal(again.wasm.door_read(field.joined),0);
  move(q,3208,764,366);move(q,3209,870,383);take(q,3210);
  take(q,3211);take(q,3215);const near=by(again,54,100);
  take(near,3217);assert.equal(again.wasm.door_read(field.failure),7);
  take(near,3232);take(near,3217);
  const courier=await freshJourney(again.save());assert.equal(courier.wasm.door_read(field.posts),2);
  assert.equal(courier.wasm.door_read(field.outward),0);take(by(courier,53,870),3216);
  assert.equal(courier.twoDoors.gate(),60*960+857);assert.equal(courier.wasm.door_read(field.carried),0);
});
test("after a dated fourth-day correction the people keep the bad sheet and the little chase can print two truly open fates",async()=>{
  const j=(await enter(61)).play;
  assert.equal(j.twoDoors.gate(),Infinity);
  assert.equal(j.wasm.door_read(field.resolved),0);
  stubs(j);const q=matchEnds(j);take(q,3212);take(q,3219);take(q,3214);
  assert.equal(j.wasm.door_read(field.failure),4);
  const dated=await freshJourney(j.save()),bench=by(dated,54,852);
  assert.equal(dated.wasm.door_read(field.wrongDay),1);
  correction(dated,bench);bench.wait(4);
  assert.equal(dated.wasm.door_read(field.posts),0);
  const g=by(dated,60,120);dock(g,3221,3228);assert.equal(dated.wasm.door_read(field.lines),0);
  dock(g,3220,3228);dock(g,3221,3229);
  dock(g,3226,3224);dock(g,3223,3225);take(g,3227);
  assert.equal(dated.wasm.door_read(field.trial),2);assert.equal(dated.wasm.door_read(field.sealed),0);
  const again=await freshJourney(dated.save()),press=by(again,60,128);
  dock(press,3223,3224);take(press,3227);
  assert.deepEqual(again.save().twoDoors.fields.slice(20,25),[3,2,2,3,1]);
  assert.match(again.narrative,/Piero, Mino Raso’s lodger.*fate left open/);
});
