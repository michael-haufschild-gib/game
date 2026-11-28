import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney,dock as wire } from "../../game/testing/gestures-fixture.mjs";
import { playKey } from "../../arcs/chorus/gesture-fixture.mjs";
import { hearLift,listeningBench } from "./pipe-rehearsal.mjs";
import { pipeTransfer } from "./pipe-space.js";

test("Toma's lower reed reaches the private cup first and walking away from it brings up Rosina's trumpet",async()=>{
  const {notes,near,far}=await hearLift();
  assert.deepEqual(notes.map(n=>[n.port,n.reflected,n.hz]),[[0,false,110],[1,false,110]]);
  const [blue,house]=notes.map(n=>n.lip);
  const byCup=pipeTransfer(blue,near),across=pipeTransfer(blue,far);
  assert.ok(byCup.gain>across.gain*3 && byCup.cutoff>across.cutoff*1.4);
  assert.ok(pipeTransfer(house,far).gain>across.gain*3);
  assert.ok(pipeTransfer(house,near).pan>0 && across.pan<0);
});

test("putting the felt over the archive's stored alto removes the audible source and the soot without undoing the old testimony",async()=>{
  const {g,arrivals}=await listeningBench(36);
  const open=playKey(g,1012);
  assert.equal(open[1].strokes.length,1);
  assert.deepEqual(arrivals.map(n=>[n.port,n.voice,n.worldY]),[[1,"alto",352]]);
  wire(g,1013,1014);
  const covered=playKey(g,1012);
  assert.ok(covered.every(r=>r.strokes.length===0));
  assert.equal(arrivals.length,1);
  const retained=await freshJourney(g.play.save(),e=>{if(e.type==="resonance")arrivals.push(e);});
  retained.tick(.10);
  assert.deepEqual(retained.snapshot().drama.chorus.rakes.map(r=>r.strokes),[[],[]]);
  assert.equal(arrivals.length,1);
});
