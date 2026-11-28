import assert from "node:assert/strict";
import test from "node:test";
import { frameCapacity,stageClock } from "./cadence.js";

function walk(refresh) {
  const clock=stageClock(),paint=[];
  let distance=0;
  for(let i=0;i<=refresh*4;i++) {
    const t=i*1000/refresh;
    const dt=clock.advance(t,true,seconds=>{distance+=90*seconds;});
    if(dt!==null && t>2000)paint.push(i);
  }
  return {distance,paint};
}
test("walking the same distance gives each step an even exposure on 60, 90 and 120 Hz screens",()=>{
  for(const [hz,refreshes] of [[60,1],[90,2],[120,2],[144,3]]) {
    const {distance,paint}=walk(hz);
    assert.equal(distance,360);
    assert.ok(Math.abs(paint.length-2*hz/refreshes)<=1);
    assert.ok(paint.slice(1).every((v,i)=>v-paint[i]===refreshes));
  }
});
test("when the GPU is occupied Mara keeps walking, and closing the curtain suspends missed time",async()=>{
  const fences=[];
  const capacity=frameCapacity({onSubmittedWorkDone:()=>new Promise((resolve,reject)=>fences.push({resolve,reject}))});
  const clock=stageClock();
  let distance=0,painted=0;
  function visit(t) {
    const draw=clock.advance(t,capacity.ready,dt=>{distance+=120*dt;});
    if(draw!==null){capacity.submitted();painted++;}
    return draw;
  }
  for(let i=0;i<=6;i++)visit(i*1000/60);
  assert.deepEqual([distance,painted],[12,2]);
  fences[0].resolve();await Promise.resolve();
  assert.ok(visit(7*1000/60)>.08);
  fences[1].reject(Error("device lost"));await Promise.resolve();
  clock.reset();visit(90000);
  assert.equal(distance,14);
});
