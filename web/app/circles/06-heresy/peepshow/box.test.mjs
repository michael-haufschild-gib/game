import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { seeHands } from "./rehearsal.mjs";

test("the surviving viewpoint, moving cheek and Silvio's sounding glass persist on the walk to his confession",async()=>{
  const desk=await enter(40),start=desk.play;
  desk.dock(1,4);
  desk.move(0,473+43*Math.sin(.63),336-43*Math.cos(.63));
  desk.move(2,567,391);desk.proof(3);
  const {g,items}=seeHands(start);
  const midway=start.save();
  const sounds=[];
  const j=await freshJourney(midway,event=>{if(event.type==="peepshow")sounds.push(event);});
  assert.equal(j.peepshow.snapshot(40).seen,2);
  assert.equal(j.wasm.peep_get(6),0);
  const rest=g.item(items.get(2000)),restored=j.snapshot().props.find(p=>p.kind===2000);
  assert.deepEqual([restored.x,restored.y],[rest.x,rest.y]);
  const hand=new Gestures(j,40);
  hand.dock(items.get(2001),items.get(2003));
  physicalWalk(j,40*960+931);
  for(let i=0;i<1400 && j.wasm.peep_get(3)!==4;i++)j.tick(1/60);
  assert.equal(j.wasm.peep_get(3),4);
  assert.ok(sounds.some(e=>e.voice==="goblet" && e.strength>.1));
  assert.equal(j.peepshow.gate(),Infinity);
  assert.equal((await freshJourney(j.save())).wasm.peep_get(3),4);
});
