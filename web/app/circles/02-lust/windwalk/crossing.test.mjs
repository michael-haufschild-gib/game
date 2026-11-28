import assert from "node:assert/strict";
import test from "node:test";
import { Gestures,enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { handhold,hitProp } from "../../../game/input/handholds.js";

const kind=(g,k)=>g.play.snapshot().props.find(p=>p.kind===k);
function demonstrate(g){
  g.inspect(kind(g,1602).id);
  assert.match(g.play.narrative,/stiff middle fingers|bad fingers/u);
  assert.equal(kind(g,1603).interactive,false);
  g.move(kind(g,1601).id,282,385);
  assert.match(g.play.narrative,/dent fits/u);
  assert.equal(kind(g,1603).interactive,true);
}
async function work(branch){
  const east=await enter(11);
  const play=east.play;
  demonstrate(east);
  const splice=kind(east,1603).id;
  const eye=kind(east,branch===1?1602:1604).id;
  east.dock(splice,eye);
  assert.match(play.narrative,/strain.*red end back past the handrail.*slatted shutter/u);
  const tail=kind(east,1600);
  const grip=handhold(11,tail);
  const byRope=hitProp(play.wasm,11,grip.x,256,3,play);
  assert.equal(byRope.prop.id,tail.id);
  assert.equal(byRope.viaBody,true);
  east.move(tail.id,tail.x,343);
  east.wait(3);
  const rig=play.snapshot().windwalk;
  assert.ok(rig.tipY>355 && rig.tipX>94,"reefed gangway must meet the opposite sill");
  east.dock(splice,eye);
  return play;
}
async function afterBell(branch){
  const play=await work(branch);
  const earlier=play.save();
  assert.equal(earlier.windwalk.rig[2],branch);
  const future=(await enter(13)).play.save();
  future.windwalk=earlier.windwalk;
  const returned=await freshJourney(future);
  physicalWalk(returned,12*960+522);
  physicalWalk(returned,13*960+191);
  const at=new Gestures(returned,13);
  for(let i=0;i<1800&&!returned.wasm.windwalk_get(15);i++)returned.tick(1/60);
  assert.equal(returned.wasm.windwalk_get(15),1,"The same passenger must board before the stage carries a meal");
  const tail=kind(at,1605).id;
  at.move(tail,209,364);
  const working=returned.save();
  assert.ok(!working.windwalk.served && working.windwalk.rig[3]>.45);
  const again=await freshJourney(working);
  assert.equal(again.wasm.windwalk_get(15),1,"Restored feet must still bear on the moving chair");
  const end=new Gestures(again,13);
  end.move(tail,247,364);
  assert.match(again.narrative,branch===1?/peel that one/u:/warm/u);
  end.move(tail,172,364);
  const last=await freshJourney(again.save());
  assert.equal(last.snapshot().windwalk.stroke,0);
  assert.equal(last.snapshot().windwalk.served,true);
  return last;
}
test("Bice offers the pail before Mara can put a second rail in Toma’s hands; the couple stays after returning the chair",async()=>{
  const play=await afterBell(1);
  assert.equal(play.snapshot().windwalk.branch,1);
});
test("Bice receives the only running splice and can unload a full pail herself after a midway reload",async()=>{
  const play=await afterBell(2);
  assert.equal(play.snapshot().windwalk.branch,2);
});
test("the open gangway allows an old journey to cross and return with the splice still unassigned",async()=>{
  const east=await enter(11);
  const play=east.play;
  const west=10*960+779,far=11*960+278;
  physicalWalk(play,west);physicalWalk(play,far);
  assert.equal(play.trail.scene,11);
  assert.equal(play.snapshot().windwalk.branch,0);
  assert.equal(play.snapshot().windwalk.witness,0);
});
