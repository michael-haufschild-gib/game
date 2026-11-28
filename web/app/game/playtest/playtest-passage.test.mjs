import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk,by as rig,move as slide } from "../testing/gestures-fixture.mjs";
import { balconyTake,clearElbow,lowerTake,raiseSail } from "../../circles/02-lust/promptwalk/rehearsal.mjs";

function watch(j) {
  let now=j.evidence.clock.now();
  j.evidence.clock={now:()=>now};
  return ms=>{j.evidence.input();now+=ms;j.tick(1/60);};
}
const row=(j,n)=>j.playtest().rooms.find(area=>area.scene===n);

async function bothDesks(){
  const g=await enter(8),first=g.play,read=watch(first);
  read(1700);await raiseSail(g);
  assert.equal(row(first,8).firstEvidenceMs,1700);
  assert.equal(row(first,8).firstSolveMs,null,"the sail moved, but the cuff still held the stair");
  const door=rig(first,8,837);
  slide(door,1901,922,332);
  assert.equal(first.wasm.promptwalk_read(3),2,"the door struck the jamb on the wrong take");
  assert.equal(row(first,8).storyActions,0);
  read(2200);
  const j=await freshJourney(first.save()),listen=watch(j);
  listen(3100);balconyTake(j,2);
  clearElbow(j);
  const pens=rig(j,9,864);
  listen(2700);slide(pens,1906,922,405);
  assert.equal(j.wasm.promptwalk_read(12),0);
  assert.equal(row(j,9).firstSolveMs,null,"a common hammer blow still bars the lower gallery");
  assert.equal(row(j,9).storyActions,0);
  listen(1800);lowerTake(j);
  physicalWalk(j,10*960+40);
  return j;
}

test("the dry wedding cuff and separate writing stroke each register one passage before the next room appears",async()=>{
  const j=await bothDesks();
  assert.equal(j.wasm.promptwalk_read(11),2);
  assert.equal(j.wasm.promptwalk_read(12),1);
  for(const [scene,ms] of [[8,7000],[9,4500]]){
    const area=row(j,scene);
    assert.equal(area.firstSolveMs,ms);
    assert.equal(area.storyActions,1);
    assert.deepEqual(area.storyPassages,["promptwalk"]);
    assert.equal(area.passedBeforeTiming,false);
  }
  const restored=await freshJourney(j.save()),watchAgain=watch(restored);
  physicalWalk(restored,9*960+864);watchAgain(1250);
  assert.equal(row(restored,9).firstSolveMs,4500);
  assert.equal(row(restored,9).revisitMs,1250);
  assert.equal(row(restored,9).storyActions,1);
});

test("an older phone report with both desks already passed preserves its recorded totals and leaves the missing times unknown on return",async()=>{
  const data=(await bothDesks()).save();
  data.playtest={version:1,rooms:[8,9].map(scene=>({
    scene,partial:false,investigationMs:145200,handlingMs:87340,revisitMs:0,placements:6,
    inspections:2,storyActions:0,visits:1,firstEvidenceMs:98700,firstSolveMs:null,
  }))};
  const j=await freshJourney(data),attend=watch(j);
  for(const scene of [8,9]){
    const area=row(j,scene);
    assert.equal(area.firstEvidenceMs,98700);
    assert.equal(area.firstSolveMs,null);
    assert.equal(area.passedBeforeTiming,true);
    assert.equal(area.storyActions,0);
    assert.equal(area.storyActionsPartial,true);
    assert.deepEqual(area.storyPassages,[]);
  }
  physicalWalk(j,8*960+860);attend(3350);
  const again=await freshJourney(j.save());
  const prior=row(again,8);
  assert.equal(prior.firstSolveMs,null);
  assert.equal(prior.revisitMs,3350);
  assert.equal(prior.investigationMs,145200);
  assert.equal(prior.handlingMs,87340);
  assert.equal(prior.storyActions,0);
  assert.ok(!again.playtest().rooms.some(area=>area.scene<8),"earlier inherited rooms have no recorded visits");
});
