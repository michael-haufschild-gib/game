import test from "node:test";
import assert from "node:assert/strict";
import { platePath, sceneryLibrary } from "./places.js";

const settled=()=>new Promise((resolve)=>setImmediate(resolve));

test("a restored stage keeps its own painting while an adjacent file fails and becomes available again",async()=>{
  const restored={name:"wind arch"};
  const index=7, next=platePath(index+1);
  let time=0,offline=true;
  const requests=[];
  const load=async(key)=>{
    requests.push(key);
    if(key===next && offline)throw new Error("lost connection");
    return {name:key};
  };
  const stock=sceneryLibrary(restored,64,index,load,()=>time);
  const view=()=>stock.pair(index*960,960).plates;
  assert.deepEqual(view(),[restored,restored]);
  await settled();
  for(let frame=0;frame<30;frame++){time+=30;view();}
  assert.equal(requests.filter((key)=>key===next).length,1);
  offline=false;time+=150;
  assert.deepEqual(view(),[restored,restored]);
  await settled();
  assert.deepEqual(view(),[restored,{name:next}]);
  assert.equal(requests.filter((key)=>key===next).length,2);
});

test("a decode that finishes after Mara has walked away cannot displace the current set",async()=>{
  const start={name:"bell"},pending=new Map();
  const stock=sceneryLibrary(start,64,0,(key)=>new Promise((resolve)=>pending.set(key,resolve)),()=>0);
  stock.pair(0,960);
  const former=pending.get(platePath(1));
  stock.pair(63*960,960);
  pending.get(platePath(63))({name:"daylight"});
  former({name:"old auditorium"});
  await settled();
  const view=stock.pair(63*960,960);
  assert.deepEqual(view.plates,[{name:"daylight"},{name:"daylight"}]);
  stock.pair(0,960);
  assert.notEqual(pending.get(platePath(1)),former,"returning to Limbo must decode a fresh adjoining painting");
});
