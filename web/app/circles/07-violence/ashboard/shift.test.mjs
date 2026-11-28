import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { adjust,finished,follow,sendAsh,until } from "./rehearsal.mjs";
import { boyPose,dryCuts,stainedStocking,workerPose } from "./poses.js";
function worldContact(pose,point){
  return [pose.x+point[0]*pose.size*pose.face,pose.y+point[1]*pose.size];
}

test("the worker gathers the foot that met the live gutter water into both of her hands",async()=>{
  const g=await enter(44),j=g.play;
  physicalWalk(j,44*960+812);
  let brushed=false,lifted=false;
  for(let frame=0;frame<330&&!lifted;frame++){
    j.tick(1/60);
    const s=j.snapshot().ashboard,p=workerPose(s,frame/60),foot=worldContact(p,p.feet[1]);
    if(foot[1]>=s.water)brushed=true;
    if(brushed&&s.lifting&&foot[1]<s.water-14){
      for(const palm of p.hands){
        const [x,y]=worldContact(p,palm);assert.ok(Math.hypot(foot[0]-x,foot[1]-y)<5);
      }
      assert.ok(worldContact(p,p.feet[0])[1]>foot[1]+14);
      lifted=true;
    }
  }
  assert.equal(lifted,true,"The water contact must lead to the woman lifting that heel away from the grit.");
});

test("the boy shoulders his marked board from the real river, gives dry standing room and puts the same clean cuts down beside the brake",async()=>{
  const events=[],j=await finished(true,events),s=j.snapshot().ashboard;
  assert.equal(s.offer,1);assert.ok(s.stain<.25);
  assert.ok(s.beamX>45*960 && s.beamY>418);
  assert.ok(events.some(e=>e.type==="ashboard"&&e.voice==="knuckle"));
  assert.equal(j.wasm.ashwood_read(9),0);
  const restored=await freshJourney(j.save());
  physicalWalk(restored,42*960+674);
  assert.ok(restored.snapshot().ashboard.x>45*960);
  physicalWalk(restored,45*960+70);
  for(let i=0;i<125;i++)restored.tick(1/60);
  const end=restored.snapshot().ashboard,p=boyPose(end),foot=worldContact(p,p.feet[1]);
  assert.equal(end.offer,1);
  assert.ok(Math.abs(foot[0]-end.beamX-dryCuts[1]*Math.cos(end.beamAngle))<.5);
  assert.ok(Math.abs(foot[1]+2-end.beamY-dryCuts[1]*Math.sin(end.beamAngle))<.5);
});
test("the first dirty wash darkens the wood, the boy kneels for the worker and the former ferry decisions keep their independent record",async()=>{
  const events=[],j=await finished(false,events),s=j.snapshot().ashboard;
  assert.equal(s.offer,2);assert.ok(s.stain>.35);
  assert.ok(events.some(e=>e.type==="ashboard"&&e.voice==="sole"));
  const worker=workerPose(s,0),boy=boyPose(s);
  assert.ok(worker.x>boy.x&&worker.x-boy.x<50);
  const past=j.save();delete past.ashboard;
  const former=await freshJourney(past);
  assert.equal(former.wasm.ashboard_read(11),0);
  assert.equal(former.wasm.ashboard_read(0),0);
  assert.ok(former.findings.has(44));
});

test("his white stocking clears the end before it enters the wash, giving both dry footholds to her",async()=>{
  const g=await follow(),j=g.play,w=j.wasm;
  sendAsh(g);until(j,()=>w.ashboard_read(7)>.3,"The loose board must dip");
  adjust(g,2601,701);
  until(j,()=>w.ashboard_read(0)===5&&stainedStocking(j.snapshot().ashboard),"His white foot never reached the wash");
  const s=j.snapshot().ashboard,b=boyPose(s),toes=worldContact(b,b.feet[1]);
  assert.ok(toes[0]>44*960+754+73&&toes[1]>=s.water);
  until(j,()=>w.ashboard_read(3)>.40,"The worker could not take the offered board");
  const woman=workerPose(j.snapshot().ashboard,0),feet=woman.feet.map(p=>worldContact(woman,p));
  for(const [x,y] of feet){
    const run=x-44*960-754;
    assert.ok(run>4&&run<73&&Math.abs(y-413-run*Math.tan(s.angle))<4.5);
  }
});
