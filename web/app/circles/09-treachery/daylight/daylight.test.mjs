import assert from "node:assert/strict";
import test from "node:test";
import { Campaign } from "../../../game/testing/campaign-fixture.mjs";
import { enter,freshJourney,Gestures,physicalWalk,anyId as fitting } from "../../../game/testing/gestures-fixture.mjs";
import { enterFrom,keeperView,thread,warmKeeper } from "./rehearsal.mjs";

function printSheet(g){
  g.dock(1,8);g.dock(2,9);g.move(0,629,375);g.move(3,448,290);
  g.move(4,704,344);g.wait(3);g.dock(5,11);g.inspect(6);g.wait(8);g.proof(7);
}
function readInSquare(p){
  const hands=[];
  for(let i=0;i<4;i++){
    const s=p.snapshot(),m=s.drama.marks[0];hands.push(m.role);
    p.down(s.origin+m.x,m.y,10);p.up(s.origin+m.x,m.y);
    for(let frame=0;frame<1800&&p.drama.exchange;frame++)p.tick(1/60);
  }
  return hands;
}

test("Mara takes a real lower footing, loses the loaded wet corner and restores its drying shape behind the keeper",async()=>{
  const g=await warmKeeper();enterFrom(g,2500);
  assert.equal(keeperView(g).inside,true);
  const edge=fitting(g,2503);
  g.dock(edge,fitting(g,2504));
  assert.equal(keeperView(g).visits&1,1);
  assert.ok(g.play.floorY>459&&g.play.narrative.includes("rolls"));
  g.move(fitting(g,2502),478,403);g.wait(.32);
  const before=keeperView(g),p=await freshJourney(g.play.save());
  assert.equal(p.snapshot().daylight.inside,true);
  assert.ok(Math.abs(before.wet-p.snapshot().daylight.wet)<.001);
  assert.ok(Math.abs(p.floorY-g.play.floorY)<1);
  const returned=new Gestures(p,61);
  returned.wait(4);assert.ok(keeperView(returned).bears);
  returned.move(fitting(returned,2502),374,403);returned.wait(6);
  assert.ok(keeperView(returned).wet>.95 && !p.kitchenExtinguished);
  enterFrom(returned,2501);assert.ok(!keeperView(returned).inside&&p.floorY<=424);
});
test("the reverse cord seats the same spring and extinguishes Lucia only at the normal commitment",async()=>{
  const g=await warmKeeper();enterFrom(g,2501);thread(g);
  assert.equal(g.play.wasm.prop(4,4),2);assert.equal(g.play.kitchenExtinguished,false);
  g.move(fitting(g,2502),516,403);g.wait(9);
  assert.equal(g.play.kitchenExtinguished,true);assert.equal(g.item(fitting(g,2503)).visible,false);
  enterFrom(g,2500);
  assert.equal(g.item(8).state,2);assert.equal(g.item(1).interactive,false);
  const angle=(Math.atan2(-66,58)+Math.atan2(6,71))/2;
  g.move(2,618+35*Math.cos(angle),346+35*Math.sin(angle));g.proof(3);
  assert.ok(g.play.findings.has(61));
  await new Campaign(g.play).pass(61);
  assert.equal(g.play.drama.finished(61),true);
  physicalWalk(g.play,62*960+273);
  const press=new Gestures(g.play,62);printSheet(press);
  physicalWalk(g.play,63*960+278);
  assert.equal(g.play.snapshot().drama.episode,"square");
  assert.equal(g.play.daylight.snapshot(62).visits&4,0);
  assert.deepEqual(readInSquare(g.play),["clerk","ada","sill","sill"]);
  assert.equal(g.play.snapshot().drama.resting,true);
});
test("the existing cold press save admits either door and the oblique grey view survives returning to the front",async()=>{
  const g=await enter(62);g.wait(.2);
  assert.equal(keeperView(g).visits,0);
  enterFrom(g,2501);physicalWalk(g.play,62*960+465);
  assert.ok(g.play.floorY>461);assert.equal(keeperView(g).visits&4,4);
  const p=await freshJourney(g.play.save());
  assert.equal(p.snapshot().daylight.inside,true);assert.equal(p.snapshot().daylight.visits&4,4);
  p.tick(.05);
  assert.match(p.snapshot().narrative,/spoon is where it fell/u);
  const glass=new Gestures(p,62);glass.inspect(fitting(glass,2505));glass.wait(.5);
  assert.match(p.snapshot().narrative,/drove that nail in crooked/u);
  const back=new Gestures(p,62);enterFrom(back,2500);
  assert.equal(p.snapshot().daylight.inside,false);assert.ok(back.item(0).interactive);
});
test("an unreadable service record still opens the original keeper with all prior decisions intact",async()=>{
  const g=await warmKeeper(),old=g.play.save();
  const j=await freshJourney({...old,daylight:{version:1,fields:"123456"}});
  j.tick(.05);
  assert.equal(j.wasm.prop(8,4),2);
  assert.equal(j.wasm.prop(0,6),1);
  assert.equal(j.snapshot().daylight.inside,false);
  assert.equal(j.snapshot().daylight.visits,0);
});
