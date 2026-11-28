import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,by as at,anyId as kind } from "../../../game/testing/gestures-fixture.mjs";
import { boards,hear,see,setDown,wake } from "./walk.mjs";
test("a bank splash waits for the hand or boots and the registered shadow persists through the original entrances",async()=>{
  const {play}=await enter(48);
  const creek=at(play,42,322);
  const view=play.wasm;
  creek.dock(kind(creek,1500),kind(creek,1502));
  assert.equal(view.woodland_read(1),0);
  creek.tap(246,303);creek.wait(.4);assert.equal(view.woodland_read(1),0);
  creek.tap(229,432);creek.wait(.04);
  assert.equal(view.woodland_read(1),0,"A remote screen contact cannot shake the branch");
  for(let f=0;f<1000&&!view.woodland_read(1);f++)play.tick(1/60);
  assert.equal(view.woodland_read(1),2);
  const resumed=await freshJourney(play.save()),ink=at(resumed,43,168);
  see(ink);const stayed=await freshJourney(resumed.save());
  assert.equal(stayed.wasm.woodland_read(3),1);
  const bank=at(stayed,42,269);
  assert.equal(bank.item(kind(bank,1500)).interactive,false);
});
test("each old choice changes the loaded bearing and the single live bird keeps the selected shelter after reload",async()=>{
  const first=(await enter(48)).play,creek=at(first,42,266);
  wake(creek);see(at(first,43,161));at(first,45,170);
  hear(first);hear(first);
  const arriving=first.save();
  for(const road of [1,2]){
    const voices=[],j=await freshJourney(arriving,e=>{if(e.type==="woodland")voices.push(e.voice);});
    hear(j,road-1);
    assert.deepEqual(j.drama.book.get(45),[0,0,road-1]);
    const bird=j.snapshot().drama.objects.find(o=>o.kind==="bird");
    assert.equal(bird.owner,"child");assert.equal(bird.parrot.wood,true);
    const end=at(j,48,385);boards(end);
    end.move(kind(end,1505),road===1?887:828,404);end.wait(2);
    end.inspect(kind(end,1506));assert.equal(j.wasm.woodland_read(5),0);
    setDown(end,road);end.wait(2.7);assert.deepEqual(voices,["feathers","murmur"]);
    const replay=[],saved=await freshJourney(j.save(),e=>{if(e.type==="woodland")replay.push(e.voice);});
    at(saved,48,886).wait(4);
    assert.equal(saved.wasm.woodland_read(5),road);assert.deepEqual(replay,[]);
    assert.deepEqual(saved.drama.book.get(45),[0,0,road-1]);
  }
});
test("a previous save with a returned soldier's blanket keeps its choice and crossing without inventing a bird landing",async()=>{
  const {play}=await enter(51);at(play,45,170);hear(play);hear(play);hear(play,0);
  at(play,49,125);
  const old=play.save();delete old.woodland;
  const back=await freshJourney(old);
  assert.equal(back.scene,49);assert.equal(back.findings.has(48),true);
  assert.deepEqual(back.drama.book.get(45),[0,0,0]);
  const g=at(back,48,816);
  assert.equal(g.play.wasm.woodland_read(13),1);assert.equal(g.play.wasm.woodland_read(5),0);
});
