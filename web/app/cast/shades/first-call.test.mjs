import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney } from "../../game/testing/gestures-fixture.mjs";
import { laundress } from "./waiting.js";
import { foldedElbow } from "./sleeve.js";

const span=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test("the laundress draws away at the impact and the gallery answers once after her hand has moved",async()=>{
  const heard=[],j=await freshJourney(null,e=>{if(e.type==="bell" || e.type==="shades")heard.push(e);});
  j.start();
  const held=laundress({...j.snapshot(),time:0});
  const whenHeard=[];
  for(let i=1;i<=220;i++){
    const count=heard.length;j.tick(1/60);
    const p=laundress({...j.snapshot(),time:i/60});
    const elbow=foldedElbow(p.shoulder,p.wrist);
    assert.ok(Math.abs(span(p.shoulder,elbow)-16.6)<.02 && Math.abs(span(elbow,p.wrist)-26.4)<.02,
      "The two lengths of the painted sleeve must continue to meet at the working elbow");
    if(!heard.length)assert.equal(p.startle,0);
    if(heard.length>count)whenHeard.push({time:i/60,pose:p});
  }
  assert.deepEqual(heard.map(e=>e.type),["bell","shades"]);
  const [strike,breath]=whenHeard;
  assert.ok(breath.time-strike.time>=1.43 && breath.time-strike.time<1.49);
  assert.ok(breath.pose.startle>.94 && span(held.wrist,breath.pose.wrist)>5);
});

test("returning after the lower row is named leaves the empty coat on the chair through a whole lift",()=>{
  const moments=[0,4,9,14,21],before=moments.map(time=>laundress({time}));
  const after=moments.map(time=>laundress({time,lowerRowNamed:true}));
  assert.ok(Math.max(...before.map(p=>p.hem[1]))-Math.min(...before.map(p=>p.hem[1]))>17);
  assert.ok(after.every(p=>p.hem[1]===-27 && p.wrist[0]===30 && p.lift===0));
  assert.ok(span(after[0].wrist,before[0].wrist)>20);
});
