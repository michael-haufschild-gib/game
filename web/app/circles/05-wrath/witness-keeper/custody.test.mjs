import assert from "node:assert/strict";
import test from "node:test";
import { wrist } from "../../../cast/ensemble/movement.js";
import { floorAt } from "../../../cast/ensemble/floor.js";
import { perform } from "../jettyvoices/rehearsal.mjs";
import { freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { setLantern,origin } from "../witness-lantern/rehearsal.mjs";

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const ada=s=>s.drama.players.find(p=>p.role==="ada");
function palms(s){
  const {near,far}=s.drama.witnessPrint,body=ada(s).body;
  assert.ok(distance(wrist(body),near)<.01 && distance(wrist(body,true),far)<.01);
  assert.equal(s.drama.objects.some(p=>p.kind==="towel"),false);
  assert.equal(s.props[8].visible,false);
}
function until(j,done){
  for(let t=0;t<2500 && !done();t++)j.tick(1/60);
  assert.ok(done(),"Mara must physically finish the requested contact");
}
test("one print leaves the spring only under Mara's fingers; Ada takes its far end and keeps it after a cold return",async()=>{
  const {g}=await setLantern(),j=g.play;
  const before=j.snapshot();
  assert.equal(before.deposition[0],2);
  assert.equal(before.drama.witnessPrint,undefined);
  assert.equal(before.drama.objects.some(o=>o.kind==="towel"),false);
  g.grip(4);j.key("Escape");
  assert.equal(j.snapshot().props[8].visible,true);
  assert.equal(j.snapshot().drama.witnessPrint,undefined);
  g.grip(4);until(j,()=>j.findings.has(34));
  const first=j.snapshot(),grip=first.drama.witnessPrint.release;
  assert.ok(distance(grip,{x:first.action.handWorldX-origin,y:first.action.handY})<.05);
  assert.ok(distance(grip,{x:649,y:365})<.1);
  palms(first);g.wait(.10);
  const mid=j.snapshot(),rejoined=await freshJourney(j.save());
  assert.ok(distance(mid.drama.witnessPrint,rejoined.snapshot().drama.witnessPrint)<.01);
  j.tick(.1);g.wait(.4);
  const desk=j.snapshot();palms(desk);
  assert.ok(distance(desk.drama.witnessPrint,{x:662,y:352})<.1);
  const cleared=j.save().locations.find(r=>r.scene===34).machine;
  const older=await freshJourney({version:1,started:true,scene:34,machine:cleared,actorX:688});
  const restored=older.snapshot(),ink=restored.drama.witnessPrint;
  palms(restored);assert.ok(distance(ink.near,restored.drama.marks.find(m=>m.role==="ada"))<.01);
});

test("Ada carries the printed cuff up the actual quay ramp; inspecting the ink leaves Neri his spoon stroke and the couple their song",async()=>{
  const {g}=await setLantern();g.proof(4);perform(g,0);g.wait(2.05);
  const s=g.play.snapshot(),body=ada(s);
  assert.ok(body.x>742 && body.x<803);
  assert.ok(Math.abs(body.feetY-floorAt(s.terrain,origin+body.x))<.01);
  const j=await freshJourney(g.play.save()),returned=j.snapshot();
  assert.equal(ada(returned).x,body.x);palms(returned);
  const mark=returned.drama.marks.find(m=>m.observation),newG=new Gestures(j,34);
  const corner=mark.outline.points[0];
  newG.tap(mark.outline.x+corner[0]+3,mark.outline.y+corner[1]+3);
  assert.equal(j.drama.exchange?.mark.id,mark.id);
  // Every frame that still shows Mara's approach, touch or withdrawal must
  // show Ada standing where she held the print. She resumes once Mara is clear.
  until(j,()=>{
    if(!j.drama.exchange)return true;
    assert.equal(ada(j.snapshot()).x,body.x,"Ada must hold still while Mara traces the ink");
    return false;
  });
  assert.match(j.narrative,/four fingers/);
  assert.equal(j.drama.book.get(34).length,1);
  perform(newG,1);assert.ok(j.snapshot().jettySong.notes.some(n=>n.role==="spoon"));
  newG.wait(2);const sung=j.snapshot();palms(sung);
  assert.ok(sung.jettySong.throats.ada>0);
  assert.equal(ada(sung).x,851);assert.equal(ada(sung).feetY,403);
  perform(newG,2);newG.wait(.5);
  const closed=await freshJourney(j.save()),shore=closed.snapshot();palms(shore);
  assert.ok(j.drama.finished(34) && shore.jettySong.notes.some(n=>n.role==="tongue"));
  assert.ok(distance(shore.drama.marks.find(m=>m.role==="ada"),shore.drama.witnessPrint.near)<.01);
  assert.ok(shore.drama.witnessPrint.x>815 && shore.drama.witnessPrint.sx<sung.drama.witnessPrint.sx);
});
