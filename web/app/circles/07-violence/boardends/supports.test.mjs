import assert from "node:assert/strict";
import test from "node:test";
import { enter,physicalWalk,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { boards } from "../woodland/walk.mjs";
import { touchBoard,finishTurn,waitFor } from "./rehearsal.mjs";
import { bodyPose } from "../../../cast/company/gait.js";

const origin=48*960;
async function laid(){
  const g=await enter(48);boards(g);return g.play;
}
async function twoLoads(j){
  const before=j.snapshot();
  assert.deepEqual(before.drama.boardWorks.items.map(p=>p.x),[708,652],"each pickup follows the slot actually selected by this operator");
  assert.ok(before.props.slice(4,6).every(p=>!p.visible));
  touchBoard(j,false);waitFor(j,()=>j.drama.exchange?.progress>.45);
  j.key("Escape");
  assert.equal(j.wasm.boardends_state(),0,"an interrupted pickup cannot deposit either board");
  touchBoard(j);assert.equal(j.wasm.boardends_state(),1);
  const restored=await freshJourney(j.save());
  assert.equal(restored.snapshot().drama.boardWorks.items[1].x,652);
  restored.walk(origin+520);waitFor(restored,()=>restored.trail.x-origin<524);
  assert.equal(restored.wasm.boardends_state(),0,"Mara replaces the loose load before leaving its bank");
  for(let n=0;n<4;n++)touchBoard(restored);
  return restored;
}
test("the girl takes the far ends before Mara crosses and both unchanged boards become her seat",async()=>{
  const j=await twoLoads(await laid());
  assert.deepEqual(j.drama.book.get(48),[0]);
  touchBoard(j,false);waitFor(j,()=>j.drama.exchange?.progress>.94);
  const s=j.snapshot(),a=s.action,p=s.drama.players.find(x=>x.role==="child"),b=s.drama.boardWorks.items[0];
  assert.ok(s.actorX<751 && p.x>=805 && p.feetY===423,"both people must stand on their own dry bank");
  assert.ok(Math.abs(p.touchX-(b.x+21))<3 && Math.abs(a.handWorldX-origin-(b.x-22))<4);
  finishTurn(j);const g=await freshJourney(j.save());
  touchBoard(g);assert.deepEqual(g.drama.book.get(48),[0,0]);
  assert.ok(g.trail.x>=origin+799);
  touchBoard(g);const sat=g.snapshot();
  assert.ok(sat.drama.boardSeat);
  assert.deepEqual(sat.drama.boardWorks.items.map(p=>[p.x,p.y]),[[859,391],[901,391]]);
  const motion={moving:0,distance:0,sitting:1},hips=bodyPose(sat,motion).hip;
  assert.ok(Math.abs(sat.floorY+hips[1]-sat.drama.boardWorks.items[1].y)<4);
  physicalWalk(g,49*960+86);
  const back=await freshJourney(g.save());
  assert.equal(back.wasm.boardends_state(),8);
  assert.deepEqual(back.snapshot().drama.boardLoad.map(p=>p.written),[true,false]);
  physicalWalk(back,origin+891);
  touchBoard(back);assert.ok(back.snapshot().drama.boardSeat,"returning Mara may rest on her own two boards again");
});
test("keyboard operates a board at its physical rest and an old completed episode keeps its earned transfer",async()=>{
  const j=await laid(),m=j.snapshot().drama.marks[0];
  for(let k=0;k<110 && j.input.focus!==m.id;k++)j.key("ArrowDown");
  assert.equal(j.input.focus,m.id);j.key("Enter");finishTurn(j);
  assert.equal(j.wasm.boardends_state(),1);
  const old=j.save();delete old.drama.boardEnds;
  old.actorWorldX=origin+850;old.feetY=423;
  old.drama.scenes.push({scene:48,choices:[0,0]});
  const resumed=await freshJourney(old);
  assert.equal(resumed.wasm.boardends_state(),6,"the previous witnessed handback is still earned");
  touchBoard(resumed);
  assert.equal(resumed.drama.finished(48),true);
  const past=await enter(55);
  const reopened=await freshJourney(past.play.save());
  assert.deepEqual(reopened.snapshot().props.slice(6,8).map(p=>p.visible),[true,true]);
});
test("the bundle has one physical destination and premature contact cannot reveal the final reading",async()=>{
  const {play}=await enter(55),r=play.save();
  r.drama.scenes.push({scene:48,choices:[0,0,0]});
  r.drama.boardEnds={version:1,phase:8,girl:845};
  const j=await freshJourney(r),before=j.snapshot();
  assert.ok(before.props.slice(6,8).every(p=>!p.visible));
  assert.equal(before.drama.boardLoad.length,2);
  touchBoard(j,false);
  j.key("Escape");assert.equal(j.wasm.boardends_state(),8);
  const restored=await freshJourney(j.save());
  touchBoard(restored);
  const onDesk=restored.snapshot();
  assert.equal(onDesk.drama.boardLoad,undefined);
  assert.deepEqual(onDesk.props.slice(6,8).map(p=>[p.visible,p.x]),[[true,366],[true,418]]);
  assert.ok(onDesk.props.slice(6,8).every(p=>!p.interactive),"the printer still needs both rubbings before she can use the boards");
  const later=await freshJourney(restored.save());
  assert.equal(later.wasm.boardends_state(),9);
  assert.equal(later.snapshot().drama.marks.some(m=>m.boardFrom===8),false);
});
