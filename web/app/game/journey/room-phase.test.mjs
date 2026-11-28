import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../testing/gestures-fixture.mjs";

function drop(play) {
  play.rooms.select(11);
  play.wasm.grab(2);
  play.wasm.drag_to(441,252);
  play.wasm.release();
}
const row=(data,id)=>data.locations.find(x=>x.scene===id);
const height=play=>play.snapshot().props[2].y;

test("the falling Wedding Lift chest and a separately parked mill resume at their own substeps",async()=>{
  const {play}=await enter(11);
  play.rooms.visit(15);
  play.wasm.step(.003);
  drop(play);
  play.tick(.08);
  const save=JSON.parse(JSON.stringify(play.save()));
  assert.equal(row(save,15).phase,Math.fround(.003));
  assert.ok(row(save,11).phase>.004 && row(save,11).phase<.006);
  const resume=await freshJourney(save);
  for(const dt of [.07,.001,.045,.01,.025,.09]){
    play.tick(dt);resume.tick(dt);
    assert.deepEqual([height(resume),row(resume.save(),15).phase],[height(play),row(play.save(),15).phase]);
  }
  assert.ok(height(resume)>277 && height(resume)<332);
});

test("a malformed duplicate cannot replace a falling chest; a historical field-only entry starts on a tick",async()=>{
  const {play}=await enter(11);
  drop(play);play.tick(.08);
  const save=play.save(),historical=structuredClone(save);
  delete row(historical,11).phase;
  const old=await freshJourney(historical);
  const malformed={scene:11,machine:[.26,0,0,0,0,0],phase:-.002};
  const retained=await freshJourney({...save,locations:[...save.locations,malformed]});
  play.tick(.07);retained.tick(.07);old.tick(.07);
  assert.equal(height(retained),height(play));
  assert.ok(height(old)>252 && height(old)<height(retained));
  assert.equal(row(old.save(),11).machine.length,9);
});
