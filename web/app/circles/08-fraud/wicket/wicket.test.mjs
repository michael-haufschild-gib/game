import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures,physicalWalk,anyId as item } from "../../../game/testing/gestures-fixture.mjs";
import { compare,receive,remake } from "./rehearsal.mjs";

async function prepare(){
  const g=await enter(55),p=g.play;
  physicalWalk(p,50*960+125);
  return {g:new Gestures(p,50),p};
}
function cross(p,scene,x){
  physicalWalk(p,scene*960+x);
  return new Gestures(p,scene);
}
function held(g,k){
  const id=item(g,k);g.grip(id);
  for(let f=0;f<650&&!g.play.input.action?.held;f++)g.play.tick(1/60);
  assert.equal(g.play.input.held,id);
  return id;
}
test("the girl keeps Lucia’s copy, offers the street blotter only within reach, and the empty green receipt leaves no brass",async()=>{
  const {g,p}=await prepare();
  g.wait(.2);
  const strip=item(g,1401),step=item(g,1400);
  assert.equal(g.item(strip).interactive,false);
  g.move(item(g,1402),238,379);g.wait(1);
  assert.equal(g.item(item(g,1405)).state,2);
  assert.equal(g.item(item(g,1404)).visible,false);
  g.grip(step);g.tap(145,404);g.wait(.12);
  assert.equal(g.item(strip).interactive,false,"Mara has yet to bring the street step across");
  assert.ok(g.settle(step));assert.equal(g.item(strip).interactive,true);
  held(g,1401);p.key("Escape");g.settle(strip);
  assert.equal(p.wasm.wicket_get(2),0);
  assert.equal((await freshJourney(p.save())).wasm.wicket_get(2),0);
});
test("the clerk's tally returns from the wrong latch, the drawer offers counterevidence, and the supported indoor counter receives a new caller",async()=>{
  const {g,p}=await prepare();receive(g);
  const saved=p.save(),next=await freshJourney(saved);
  const back=cross(next,53,731),tally=item(back,1404);
  assert.equal(back.item(tally).visible,true);
  back.dock(tally,item(back,1408));assert.equal(next.wasm.wicket_get(5),2);
  back.move(item(back,1406),821,392);assert.ok(next.wasm.wicket_get(6)<.14);
  compare(back);assert.match(next.narrative,/ridge|shutter/u);
  const last=await freshJourney(next.save()),front=cross(last,55,150);
  const wt=held(front,1410);front.play.move(front.origin+229,359);
  const restored=await freshJourney(last.save());
  assert.equal(restored.wasm.wicket_get(8),0,"A half-carried weight is still on its original support when the page closes");
  last.key("Escape");front.settle(wt);
  const built=new Gestures(restored,55);
  remake(built,2);built.wait(7);
  assert.equal(restored.wicket.gate(),Infinity);
  assert.ok(built.play.snapshot().drama.players.some(a=>a.role==="child"));
  const square=restored.drama.stage(restored,63),clerk=square.players.find(a=>a.role==="clerk");
  assert.ok(clerk.x<260 && clerk.x>220,"The actual clerk must work in the lowered window");
  assert.equal(square.leaf.paper,null,"she has yet to send the public copy through the press");
  assert.ok(square.marks.every(m=>m.role!=="clerk"));
  assert.ok(square.players.find(a=>a.role==="ada").x>800);
});
test("the street stool shelter survives a reload and the original girl walks back to the returned pair of boards",async()=>{
  const {g,p}=await prepare();receive(g);compare(cross(p,53,735));
  const front=cross(p,55,140);
  assert.equal(p.snapshot().drama.players.filter(person=>person.role==="child").length,0);
  remake(front,1);front.wait(1.3);
  const reopening=await freshJourney(p.save());
  assert.ok(reopening.wasm.wicket_get(15)>0&&reopening.wasm.wicket_get(15)<1);
  physicalWalk(reopening,55*960+768);
  const s=reopening.snapshot();
  assert.equal(s.drama.players.filter(person=>person.role==="child").length,1);
  const clerk=reopening.drama.stage(reopening,63).players.find(a=>a.role==="clerk");
  assert.ok(clerk.x<190,"The actual square clerk must work under the street awning");
});
test("an older journey beyond Fraud retains its discoveries and its view back across the intake desk",async()=>{
  const g=await enter(57),save=g.play.save();
  delete save.wicket;
  const old=await freshJourney(save);
  assert.equal(old.scene,57);assert.equal(old.wicket.gate(),Infinity);
  assert.ok(old.findings.has(55));
  const room=cross(old,53,740);
  assert.equal(room.item(item(room,1404)).visible,false,"A later crossing must never fabricate a missing brass tally");
  const again=await freshJourney(old.save());
  assert.equal(again.wicket.gate(),Infinity);
  assert.equal(again.wasm.wicket_get(14),0,"Returning to the old street must not invent the new choice");
});
