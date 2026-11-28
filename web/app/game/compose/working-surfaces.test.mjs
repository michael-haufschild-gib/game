import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, dock, id as fitting, move } from "../testing/gestures-fixture.mjs";
import { handhold, hitProp } from "../input/handholds.js";
import { pickState } from "../input/pick-state.js";
import { paintedDistance } from "../journey/painted-fittings.js";
import { propsOf } from "../journey/machine.js";
import { atBench, cook, lade } from "../../arcs/supper/rehearsal.mjs";

const offset=(x,y)=>(p)=>[p.x+x,p.y+y];
const handle=8,touch=1.5;
const clearance=(p,grip,[x,y])=>Math.min(Math.hypot(p.x-x,p.y-y),Math.hypot(grip.x-x,grip.y-y));
// Survey the stage in 8-unit cells and only search, at 2-unit spacing, the
// cells whose centre lies within half a diagonal of the piece's outline.
function* cell(cx,cy){
  for(let y=cy-4;y<cy+4;y+=2)for(let x=cx-4;x<cx+4;x+=2)yield [x,y];
}
function* nearOutline(state,props,p,grip){
  for(let cy=0;cy<=540;cy+=8)for(let cx=0;cx<=960;cx+=8){
    if(paintedDistance(state,p,props,grip,cx,cy)<=6)yield* cell(cx,cy);
  }
}
// A piece answers a touch at its anchor, at its handhold or on its painted outline.
function reach(state,props,p,at){
  const grip=handhold(state.scene,p);
  return Math.min(clearance(p,grip,at),paintedDistance(state,p,props,grip,...at));
}
// The place on a piece's own painted surface farthest from its anchor and
// handhold, where no other visible piece could answer the same touch.
function ownSurface(state,props,p){
  const grip=handhold(state.scene,p);
  let best={at:null,clear:handle};
  for(const at of nearOutline(state,props,p,grip)){
    const clear=clearance(p,grip,at);
    if(clear<=best.clear || paintedDistance(state,p,props,grip,...at)>0)continue;
    if(props.every(o=>o===p || !o.visible || reach(state,props,o,at)>2*touch))best={at,clear};
  }
  return best.at;
}
async function assertWorkingSurfaces(first){
  const {wasm}=await freshJourney();
  for(let scene=first;scene<first+7;scene++){
    wasm.reset(scene);
    const props=propsOf(wasm),state=pickState(wasm,scene);
    const surfaces=props.filter(p=>p.visible).map(p=>[p,ownSurface(state,props,p)]).filter(([,at])=>at);
    assert.ok(surfaces.length>0,`Scene ${scene} shows no apparatus with a working surface of its own`);
    for(const [p,[x,y]] of surfaces){
      const actual=hitProp(wasm,scene,x,y,touch);
      assert.equal(actual?.prop.id,p.id,`Scene ${scene} at (${x}, ${y}) should touch prop ${p.id}; got ${actual?.prop.id}`);
      assert.ok(actual.viaBody,`Scene ${scene}: prop ${p.id} answered at (${x}, ${y}) by its handle, not its surface`);
    }
  }
}
// Every apparatus whose painted body reaches beyond its handle can be taken
// by touching that body, wherever the room's layout puts it.
for(const [circle,first] of [["Kitchen",14],["Countinghouse",21],["Archive",35],["Ice dock",56]]){
  test(circle+" apparatus can be touched on its painted working surface",
    async()=>{await assertWorkingSurfaces(first);});
}

test("air inside a pan sling or a window frame stays walkable, and a nearby pivot wins over its beam",async()=>{
  const {wasm}=await freshJourney();
  wasm.reset(21);
  const pan=propsOf(wasm)[0];
  assert.notEqual(hitProp(wasm,21,pan.x,pan.y-27,1.5)?.prop.id,pan.id);
  wasm.reset(59);
  const frame=propsOf(wasm)[4];
  const x=(455+frame.x)/2+17*Math.sin(frame.angle);
  const y=(357+frame.y)/2-17*Math.cos(frame.angle);
  assert.notEqual(hitProp(wasm,59,x,y,1.5)?.prop.id,frame.id);
  wasm.reset(16);
  const pin=propsOf(wasm)[2];
  assert.equal(hitProp(wasm,16,pin.x,pin.y,4)?.prop.id,pin.id);
});

test("a touch on the wet cloth's far hem makes Mara take its own grip and actually move the rain catch",async()=>{
  const g=await enter(14),w=g.play.wasm,cloth=g.item(1);
  g.tap(cloth.x+48,cloth.y+5);
  assert.equal(g.play.snapshot().action.propId,cloth.id);
  g.tap(cloth.x+57,cloth.y+5);
  assert.ok(g.settle(cloth.id));
  assert.ok(Math.abs(w.prop(cloth.id,1)-cloth.x)>2);
});

test("the supper's working linen, skimmer and lip lead to the same load-bearing shaft on the hill and flooded bank",async()=>{
  const {play}=await enter(32);
  const check=(g,kind,at)=>{
    const p=g.item(fitting(g,kind)),[x,y]=at(p);
    assert.equal(hitProp(play.wasm,g.scene,x,y,1.5)?.prop.id,p.id,`Working surface of ${kind}`);
  };
  check(atBench(play,15),1201,()=>[118,362]);cook(play,15);
  check(atBench(play,17),1204,offset(10,-7));cook(play,17);
  check(atBench(play,19),1208,()=>[102,322]);lade(play,false);
  const g=atBench(play,21);
  dock(g,1212,1214);move(g,1215,106+103*play.wasm.supper_read(43),306);
  move(g,1216,178,352);
  const beam=(p)=>[p.x-29,p.y-5-28*Math.tan(p.angle)];
  check(g,1216,beam);
  move(g,1216,310,350);g.inspect(fitting(g,1217));
  check(atBench(play,32,77),1218,p=>[p.x-29,p.y-4-28*Math.tan(p.angle)]);
});
