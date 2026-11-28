import test from "node:test";
import assert from "node:assert/strict";
import { platePath, sceneryLibrary } from "./places.js";
import { depthLibrary, fingerprint, notePainting } from "./depth.js";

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
  const stock=sceneryLibrary(restored,64,index,{open:load,now:()=>time});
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
  const stock=sceneryLibrary(start,64,0,{open:(key)=>new Promise((resolve)=>pending.set(key,resolve)),now:()=>0});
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

// A painting as decodePlate leaves it: its key, stage and the fingerprint of
// the bytes fetched for it.
const bytesOf=(scene)=>Uint8Array.from([82,73,70,70,scene,scene>>8,7,3]);
const painted=(scene,bytes=bytesOf(scene))=>
  notePainting({name:platePath(scene)},{key:platePath(scene),scene,fingerprint:fingerprint(bytes)});
const mapsFor=(scenes)=>Object.fromEntries(scenes.map((scene)=>[platePath(scene),fingerprint(bytesOf(scene))]));

// Depth maps that arrive only when the test says so.
function depthFiles(sources) {
  const asked=[],waiting=new Map();
  const open=(path,scene)=>new Promise((resolve,reject)=>{asked.push([path,scene]);waiting.set(scene,{resolve,reject});});
  return {asked,waiting,library:depthLibrary({open,sources})};
}

function theatre(index,sources) {
  const decoding=new Map(),files=depthFiles(sources);
  const open=(key)=>new Promise((resolve)=>decoding.set(key,resolve));
  const stock=sceneryLibrary(painted(index),64,index,{open,now:()=>0,depth:files.library});
  return {...files,stock,arrive:(scene)=>decoding.get(platePath(scene))?.(painted(scene))};
}

test("each backcloth gets the depth map made from its fetched painting, and is shown before the map arrives",async()=>{
  const index=9,{stock,asked,waiting,arrive}=theatre(index,mapsFor([9,10]));
  let view=stock.pair(index*960,960,false,true);
  assert.deepEqual(view.depths,[null,null],"the first frame cannot wait for a depth map");
  assert.equal(view.plates[1],view.plates[0],"the stage stands in while its neighbour decodes");
  assert.deepEqual(asked,[["assets/depth/"+platePath(9)+".webp",9]]);
  arrive(10);await settled();
  view=stock.pair(index*960,960,false,true);
  assert.equal(view.plates[1].name,platePath(10),"the neighbour is shown as soon as its painting decodes");
  assert.deepEqual(view.depths,[null,null]);
  const near={depth:9},far={depth:10};
  waiting.get(10).resolve(far);await settled();
  assert.deepEqual(stock.pair(index*960,960,false,true).depths,[null,far]);
  waiting.get(9).resolve(near);await settled();
  view=stock.pair(index*960+300,960,false,true);
  assert.deepEqual(view.depths,[near,far]);
  assert.equal(asked.length,2,"a map is loaded once for as long as its painting is kept");
});

test("a repainted, unmapped or undecodable backcloth keeps the floor-line depth",async()=>{
  // 20 has a map that fails to decode, 21 was repainted after its map was
  // made and 22 has never had one.
  const sources={...mapsFor([20]),[platePath(21)]:fingerprint(bytesOf(99))};
  const {stock,asked,waiting,arrive}=theatre(20,sources);
  stock.pair(20*960+600,960,false,true);
  for(const scene of [19,21,22])arrive(scene);
  await settled();
  let view=stock.pair(20*960+600,960,false,true);
  assert.deepEqual([...view.plates,view.upcoming[0].plate].map((plate)=>plate.name),[20,21,22].map(platePath));
  assert.deepEqual(asked.map(([,scene])=>scene),[20],"neither a repainted nor an unmapped plate fetches a map");
  waiting.get(20).reject(new Error("corrupt map"));
  await settled();
  view=stock.pair(20*960+600,960,false,true);
  assert.deepEqual([...view.depths,view.upcoming[0].depth],[null,null,null]);
  assert.equal(view.plates[0].name,platePath(20),"a failed map never removes its painting");
  assert.equal(asked.length,1,"a map that failed is not fetched again for the same painting");
});

test("a renderer that does not read depth fetches no maps",async()=>{
  const {stock,asked,arrive}=theatre(30,mapsFor([30,31]));
  stock.pair(30*960,960);
  arrive(29);arrive(31);await settled();
  const view=stock.pair(30*960,960,true,false);
  assert.equal(view.plates[1].name,platePath(31));
  assert.deepEqual(view.depths,[null,null]);
  assert.deepEqual(view.upcoming.map((item)=>item.depth),[null]);
  assert.deepEqual(asked,[]);
});

test("the plate beyond the nearer crossing is composed ahead with its own depth",async()=>{
  const {stock,waiting,arrive}=theatre(40,mapsFor([39,40,41,42]));
  stock.pair(40*960,960,false,true);
  for(const scene of [39,41,42])arrive(scene);
  await settled();
  const west=stock.pair(40*960+200,960,false,true).upcoming;
  assert.deepEqual(west.map((item)=>item.plate.name),[platePath(39)],"nearer the west edge, the west plate is next");
  const east=stock.pair(40*960+700,960,false,true).upcoming;
  assert.deepEqual(east.map((item)=>item.plate.name),[platePath(42)],"nearer the east edge, the plate after the neighbour is next");
  const map={depth:42};
  waiting.get(42).resolve(map);await settled();
  assert.equal(stock.pair(40*960+700,960,false,true).upcoming[0].depth,map);
  assert.deepEqual(stock.pair(63*960+700,960,false,true).upcoming,[],"nothing lies beyond the square");
});
