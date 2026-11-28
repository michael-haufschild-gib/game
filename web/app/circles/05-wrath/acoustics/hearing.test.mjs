import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures,physicalWalk,move as turn,anyId as fixture } from "../../../game/testing/gestures-fixture.mjs";
import { boardCompany,outfit,releasePetitioners } from "../hearing/rehearsal.mjs";
import { ask,blindEast,blindWest,highDesk,waitFor } from "./rehearsal.mjs";
import { base,paths } from "./geometry.js";

test("the first call reaches the empty towpath from beyond the edge of a portrait view",async()=>{
  const j=releasePetitioners(await enter(30));
  physicalWalk(j,base+340);j.walk(base+550,423);
  waitFor(j,()=>j.acoustics.snapshot(30)?.role==="remi","no call reached the towpath");
  const s=j.acoustics.snapshot(30),dx=base+s.source[0]-j.trail.x;
  assert.ok(dx>315,"Remi was already in the forward-looking 375-unit portrait view");
  const far=paths(s,j.trail.x,j.floorY),near=paths(s,base+s.source[0]-38,j.floorY);
  assert.ok(far.reduce((sum,path)=>sum+path.gain,0)>.09&&far.every(path=>path.pan>.6));
  assert.ok(near[0].gain>far[0].gain*1.7&&near[0].cutoff>far[0].cutoff*1.7);
});

test("the same officer sounds through opposite blind ports as the real hood passes and Mara’s ear stays in place",async()=>{
  const g=await highDesk(),j=g.play,ear=base+783;
  const clear=ask(g,2206,"officer"),open=paths(clear,ear,388);
  blindWest(g);const covered=ask(g,2206,"officer"),hemp=paths(covered,ear,388);
  assert.deepEqual(clear.source,covered.source);
  assert.ok(hemp[1].gain<open[1].gain*.27&&hemp[1].cutoff<open[1].cutoff*.45);
  assert.ok(hemp[2].gain>open[2].gain*.93);
  const e=blindEast(j),east=ask(e,2206,"officer"),far=paths(east,ear,388);
  assert.ok(far[1].gain>hemp[1].gain*3.5&&far[2].gain<hemp[2].gain*.27);
  assert.ok(paths(covered,base+764,380)[0].pan>0 && paths(covered,base+955,380)[0].pan<0);
});

test("a hand reaches each real speaking opening and the wrong officer answers the child's two broken calls",async()=>{
  const g=await highDesk(),j=g.play;
  const child=ask(g,2205,"remi"),w=j.wasm;
  assert.ok(Math.abs(child.source[0]-(w.hearing_person(1,0)-base))<6);
  waitFor(j,()=>j.acoustics.snapshot(30)?.role==="officer","the officer failed to answer the speaking brass");
  const saved=j.save(),fresh=await freshJourney(saved);
  for(let i=0;i<35;i++)fresh.tick(1/60);
  assert.equal(fresh.acoustics.snapshot(30),null);
  const east=blindEast(j);const answer=ask(east,2205,"ilda");
  assert.ok(Math.abs(answer.source[0]-(w.hearing_person(2,0)-base))<6);
  assert.equal(w.hearing_read(1),0);assert.equal(w.hearing_read(0),1);
});

test("Ada's actual feet determine where her reply originates in both arrangements before the address is written",async()=>{
  const first=await highDesk(),saved=first.play.save();
  for(const side of [1,2]){
    const j=await freshJourney(saved);
    outfit(j,side);const g=boardCompany(j),p=ask(g,2205,"ada");
    assert.ok(Math.abs(p.source[0]-(j.wasm.hearing_person(0,0)-base))<6);
    assert.equal(j.wasm.hearing_read(0),4);
    turn(g,2204,43,381);turn(g,2201,side===1?51.8:52.7,404);
    waitFor(j,()=>j.wasm.hearing_read(21),"the occupied hearing failed to open");
    // Working the warp from the skiff can carry Mara back past the set seam.
    const bank=new Gestures(j,j.scene);
    bank.inspect(fixture(bank,2206));assert.equal(j.wasm.hearing_read(0),5);
    const heard=ask(new Gestures(j,j.scene),2205,"ada");
    assert.ok(heard.open.every(value=>value>.49));
    assert.equal(j.wasm.hearing_read(1),side);
    physicalWalk(j,base+1350);g.wait(.1);
    assert.equal(j.acoustics.snapshot(31),null);
  }
});
