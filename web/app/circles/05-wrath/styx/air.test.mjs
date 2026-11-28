import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { grips,splitSleeve } from "./people.js";
import { throughHood,walkToArch } from "./rehearsal.mjs";
import { livingPose,styxWitness } from "./witness.js";

test("a drifting ferry at the same pier closes the sullen's air, and the pool itself moves the opening",async()=>{
  const work=await throughHood(false),loss=await throughHood(true);
  assert.ok(Math.abs(work.room.props[3].x-loss.room.props[3].x)<1);
  assert.ok(work.hood.clearance-loss.hood.clearance>6);
  const room=work.room,p=livingPose(work.hood,0),d=livingPose(loss.hood,0);
  assert.ok(p.woman[1]<p.water&&p.man[1]>p.water,"the man gives the free pocket to her");
  assert.ok(d.woman[1]>d.water&&d.man[1]>d.water,"the low loaded edge crowds both mouths");
  assert.ok(grips(p,0).cradle[0]>grips(d,0).cradle[0]+5);
  const j=work.j,x=room.origin+463;
  j.wet.touch(x,400,35,396);
  for(let i=0;i<8;i++)j.wasm.surface_tick(1/60);
  const wave=styxWitness(j,room);
  assert.ok(Math.abs(wave.water-work.hood.water)>.2);
  assert.equal(wave.roof,work.hood.roof);
});

test("both ways of hearing Ada can be seen at the arch after walking the remaining four passages and reloading",async()=>{
  for(const [choice,expected] of [[0,"address"],[1,"sleeve"]]){
    const j=await walkToArch(choice);
    const restored=await freshJourney(j.save()),s=restored.snapshot();
    assert.equal(s.styx.memory,expected);
    const p=livingPose(s.styx,1.37),hands=grips(p,1.37);
    if(choice===0){
      assert.ok(hands.far[1]<p.water-4);
      assert.ok(Math.abs(hands.far[1]-grips(p,2.38).far[1])>1);
    }else{
      const tear=splitSleeve(p);
      assert.ok(hands.answer[0]>=tear[0][0]&&hands.answer[0]<=tear[3][0]);
      assert.ok(Math.abs(hands.answer[1]-grips(p,4.18).answer[1])>3);
    }
    assert.deepEqual(j.save().deposition,restored.save().deposition);
  }
});
