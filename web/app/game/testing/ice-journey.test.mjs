import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "./gestures-fixture.mjs";
import { sendRoll } from "../../circles/10-square/morning/press-fixture.mjs";
import { beginAt,finish } from "../../circles/09-treachery/signing/fixture.mjs";

test("a concentrated wick maps the frost bends and a properly parked spoon holds Lucia’s remembered kitchen",async()=>{
  const frost=await enter(56);
  frost.dock(2,4);
  frost.move(0,421,362);
  frost.wait(7);
  assert.equal(frost.play.snapshot().shadowX,0);
  frost.move(1,295,280);
  frost.wait(6);
  for(const x of [469,521,577]){frost.move(0,x,362);frost.wait(6);}
  frost.proof(3);
  const spoon=await enter(57);
  spoon.move(4,669,375);
  spoon.move(0,436,386);
  spoon.move(1,524,386);
  spoon.move(2,480,255);
  assert.equal(spoon.item(5).interactive,false);
  const angle=(Math.atan2(-65,129)+Math.atan2(40,86))/2;
  spoon.move(3,609+34*Math.cos(angle),288+34*Math.sin(angle));
  spoon.proof(5);
});

test("a tipped connected floe retains the timber shoe and a shifting reflection cannot replace the physical hinge",async()=>{
  const floe=await enter(58);
  floe.move(0,627,392);
  floe.move(1,402,355);
  floe.wait(3);
  floe.dock(2,6);
  floe.move(1,616,352);
  floe.move(0,290,392);
  floe.wait(3);
  floe.proof(3);
  const frame=await enter(59);
  frame.move(0,365,259);
  const apparent=frame.play.snapshot().shadowX;
  frame.move(0,590,259);
  assert.ok(Math.abs(apparent-frame.play.snapshot().shadowX)>80);
  frame.dock(1,6);
  frame.move(2,633,292);
  frame.move(3,701,324);
  frame.wait(5);
  assert.equal(frame.item(4).interactive,false);
  frame.dock(1,5);
  frame.wait(3);
  frame.proof(4);
});

test("misplaced lines print high until reset; the loaded proof takes the only light holding the kitchen in view",async()=>{
  const forme=await enter(60);
  for(const [id,target] of [[0,9],[1,8],[2,10],[3,11],[4,12],[5,13]])forme.dock(id,target);
  forme.move(6,649,247);
  assert.equal(forme.item(7).interactive,false);
  forme.move(0,291,280);
  forme.dock(1,9);
  forme.dock(0,8);
  forme.move(6,457,247);
  forme.move(6,649,247);
  forme.proof(7);
  const keeper=await enter(61);
  keeper.inspect(8);
  keeper.move(9,743,397);
  keeper.move(0,589,284);
  keeper.wait(7);
  assert.equal(keeper.item(3).interactive,false);
  keeper.dock(1,4);
  keeper.wait(2);
  const angle=(Math.atan2(-66,58)+Math.atan2(6,71))/2;
  keeper.move(2,618+35*Math.cos(angle),346+35*Math.sin(angle));
  keeper.proof(3);
});

test("the returning loaded press sends the publicly signed roll through a real opening into the daylight square",async()=>{
  const press=await enter(62);
  sendRoll(press);
  const play=press.play;
  play.walk(63*960+248);
  for(let i=0;i<2000&&play.scene!==63;i++)play.tick(1/60);
  const square=play.snapshot();
  assert.equal(square.sceneName,"The Public Reading");
  assert.equal(square.drama.daylight,1);
  assert.equal(square.complete,false);
  const clerk=square.drama.players.find(p=>p.role==="clerk");
  assert.ok(Math.abs(square.drama.leaf.boot.x-clerk.x)<16,"the printed sheet lies under the clerk who is actually here");
  for(const [i,role] of ["clerk","ada","sill","sill"].entries()){
    const stage=play.snapshot().drama,m=stage.marks.find(mark=>mark.role===role);
    assert.equal(stage.performed,i);
    const point=i===0?stage.leaf.paper:m;
    beginAt(play,point.x,point.y);
    assert.equal(play.drama.exchange.mark.role,role,"the visible object belongs to the current reader");
    finish(play);
    assert.equal(play.snapshot().drama.performed,i+1,"the contact must advance "+m.label);
  }
  assert.equal(play.snapshot().drama.resting,true);
  assert.equal(play.playtest().reachesFinalReading,true);
});
