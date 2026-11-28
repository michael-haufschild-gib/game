import test from "node:test";
import assert from "node:assert/strict";
import { enter,dock,id as fitting,move } from "../../game/testing/gestures-fixture.mjs";
import { basinLine } from "./vessel.js";
import { atBench,cook,lade } from "../../arcs/supper/rehearsal.mjs";

const peak=field=>Math.max(0,...Array.from(field?.height??[],Math.abs));
const delta=field=>Array.from(field?.height??[]).reduce((sum,x)=>sum+x,0);
const at=(g,i)=>g.play.snapshot().basins[i];
test("lowering one weight displaces its own casting bath, leaves the other flat, and brings its mean back when lifted",async()=>{
  const g=await enter(22);g.wait(.4);
  assert.equal(peak(at(g,0)),0);assert.equal(peak(at(g,1)),0);
  const before=g.item(4).y;
  g.move(0,438,370);
  const water=at(g,0),wetMean=g.item(4).y;
  assert.ok(wetMean<before-1.5,"The bronze must actually displace its test glass");
  assert.ok(peak(water)>.015);assert.ok(Math.abs(delta(water))<.001);
  assert.equal(peak(at(g,1)),0,"An undisturbed iron glass cannot inherit the neighbouring impulse");
  const line=basinLine(400,476,wetMean,water);
  assert.ok(Math.max(...line.map(([,y])=>y))-Math.min(...line.map(([,y])=>y))>.02);
  g.wait(9);assert.ok(peak(at(g,0))<.008);
  g.move(0,295,397);g.wait(9);
  assert.ok(Math.abs(g.item(4).y-before)<.03 && peak(at(g,0))<.009);
});
test("a closed Drowned Bell stays dry downstream until the real sluice is opened",async()=>{
  const g=await enter(0);g.wait(.5);
  assert.equal(at(g,1).depth,0);
  assert.equal(peak(at(g,0)),0);
  g.dock(0,1);
  const upper=at(g,0),lower=at(g,1);
  assert.ok(lower.depth>.25 && upper.depth<148.4);
  assert.ok(peak(lower)>.007,"The inflow must disturb the actual inspection well");
  g.wait(20);
  assert.ok(Math.abs(delta(at(g,0)))<.002 && Math.abs(delta(at(g,1)))<.002);
});
test("the pad on the lip and the hanging strip each displace their own share of the ink bath",async()=>{
  const g=await enter(51);g.wait(.5);
  const pad=at(g,0).rise;
  assert.ok(pad>0 && pad<.25);
  const strip=g.item(0);g.move(0,strip.x,346);
  assert.ok(at(g,0).rise>pad+.2);
  assert.ok(peak(at(g,0))>.001);
  g.move(0,strip.x,300);g.wait(9);
  assert.equal(at(g,0).rise,pad);
  assert.ok(peak(at(g,0))<.004);
  g.move(6,674,380);
  assert.equal(at(g,0).rise,0);
  g.move(6,553,365);
  assert.equal(at(g,0).rise,pad);
});

test("both pans keep their separate broth loads while the carters accelerate up the grade",async()=>{
  const {play}=await enter(21);
  cook(play,15);cook(play,17);lade(play,false);
  const g=atBench(play,21,86);
  dock(g,1212,1214);
  move(g,1215,106+103*play.wasm.supper_read(43),306);
  g.wait(5);
  const start=play.snapshot(),loads=[4,5].map(i=>start.basins[i].depth);
  assert.ok(loads.every(d=>d>2));
  const handle=fitting(g,1216);g.grip(handle);g.tap(180,352);
  let strongest=[0,0],slope=0;
  for(let i=0;i<1200 && play.input.action;i++){
    play.tick(1/60);
    if(i%4)continue;
    const frame=play.snapshot();
    strongest=strongest.map((v,n)=>Math.max(v,peak(frame.basins[4+n])));
    slope=Math.max(slope,Math.abs(frame.supper.people[0].feet-frame.supper.people[1].feet));
  }
  assert.ok(slope>5 && strongest.every(v=>v>.02));
  g.wait(8);
  assert.ok([4,5].every((slot,i)=>Math.abs(at(g,slot).depth-loads[i])<.1 && peak(at(g,slot))<.01));
});
