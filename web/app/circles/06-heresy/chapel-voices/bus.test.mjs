import assert from "node:assert/strict";
import test from "node:test";
import { chapelBus } from "./bus.js";

function speaker(){
  const starts=[],stops=[],load=[],walls=[];
  const parameter=()=>({setValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  const node=()=>({connect(to){return to;},disconnect(){}});
  const audio={currentTime:0,state:"running",createBufferSource(){
    return {...node(),start(time,offset){starts.push([this.buffer.name,offset]);},
      stop(time){stops.push([this.buffer.name,time]);this.onended();}};
  },createBiquadFilter:()=>({...node(),frequency:parameter(),Q:{}}),
  createStereoPanner:()=>({...node(),pan:parameter()}),createGain:()=>({...node(),gain:parameter()})};
  const sample=name=>new Promise(resolve=>load.push(()=>resolve({buffer:{duration:3.3,name},trim:.8})));
  const room=()=>({send:node(),room:id=>walls.push(id),close:()=>walls.push("closed")});
  return {audio,starts,stops,load,walls,bus:chapelBus(audio,node(),sample,room)};
}
const sites={mouth:[834,245],ear:[702,342],slip:[838,281],panel:[681,303,50,72]};
const frame=(reciting,...cues)=>({sites,reciting,cues});

test("the sight of the gap cuts off the recorded voice, including an attack still waiting to decode",async()=>{
  const {bus,starts,stops,load,audio,walls}=speaker();
  bus.update(frame(true,"voice"));audio.currentTime=.16;
  load.shift()();await Promise.resolve();
  assert.deepEqual(starts,[["chapel/reader",.16]]);
  bus.update(frame(false,"hush"));
  assert.ok(stops[0][0]==="chapel/reader" && stops[0][1]<.21 && !bus.voiced());
  load.shift()();await Promise.resolve();
  assert.equal(starts[1][0],"chapel/fingers");
  bus.update(frame(true,"voice"));bus.update(frame(false));
  load.shift()();await Promise.resolve();
  bus.update(frame(true,"voice"));bus.clear();load.shift()();await Promise.resolve();
  assert.deepEqual(starts.map(row=>row[0]),["chapel/reader","chapel/fingers"]);
  assert.deepEqual(walls,[5,"closed"],"a suspended chapel cannot spill its old echo after reopening");
});
