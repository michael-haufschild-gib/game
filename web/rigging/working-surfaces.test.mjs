import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney } from "../play/gestures-fixture.mjs";
import { handhold, hitProp } from "../play/handholds.js";
import { propsOf } from "../play/machine.js";
import { atBench, cook, dock, fitting, lade, move } from "../supper/rehearsal.mjs";

const offset=(x,y)=>(p)=>[p.x+x,p.y+y];
function turn(p,x,y,a=p.angle){
  return [p.x+x*Math.cos(a)-y*Math.sin(a),p.y+x*Math.sin(a)+y*Math.cos(a)];
}
const mirrorTip=(hub,x)=>(p,items)=>turn(items[hub],x,1,p.angle);
const cases=[
  [
    [14,0,offset(48,22)], [15,0,offset(-20,-5)], [16,0,offset(-22,-4)], [17,3,p=>turn(p,15,-22)],
    [18,1,p=>[p.x-15,258]], [19,7,p=>[460,337-35*Math.tan(p.angle)]], [20,0,()=>[508,347]],
  ],[
    [21,0,offset(-14,-15)], [22,0,p=>turn(p,-22,4)], [23,3,offset(20,-35)], [24,0,()=>[591,277]],
    [25,0,p=>turn(p,23,0,-.19)], [26,5,offset(26,7)], [27,1,offset(24,7)],
  ],[
    [35,5,p=>turn(p,60,0)], [36,2,p=>[(687+p.x)/2,(307+p.y)/2]], [37,0,p=>turn({x:418,y:356},-23,1,p.angle)],
    [38,1,offset(-15,-50)], [39,6,()=>[411,327]], [40,0,(_,list)=>[list[2].x+24,353]],
    [41,4,p=>[(p.x+429)/2,(p.y+335)/2]],
  ],[
    [56,6,offset(18,16)], [57,3,mirrorTip(8,-24)], [58,4,p=>turn(p,-90,6)],
    [59,4,p=>[(455+p.x)/2+34*Math.sin(p.angle),(357+p.y)/2-34*Math.cos(p.angle)]],
    [60,0,p=>turn(p,30,0)], [61,5,p=>turn(p,-31,-7)], [62,12,p=>turn(p,-18,11)],
  ],
];
async function assertPaintedRoomFixtures(rooms){
  const {wasm}=await freshJourney();
  for(const [scene,id,where] of rooms){
    wasm.reset(scene);
    const props=propsOf(wasm),p=props[id],[x,y]=where(p,props),grip=handhold(scene,p);
    assert.ok(Math.min(Math.hypot(p.x-x,p.y-y),Math.hypot(grip.x-x,grip.y-y))>8);
    const actual=hitProp(wasm,scene,x,y,1.5);
    assert.equal(actual?.prop.id,id,`Scene ${scene} at (${x}, ${y}) should touch prop ${id}; got ${actual?.prop.id}`);
    assert.ok(actual.viaBody);
  }
}
for(const [circle,rooms] of cases.entries()){
  test(["Kitchen","Countinghouse","Archive","Ice dock"][circle]+" apparatus can be touched on its painted working surface",
    async()=>{await assertPaintedRoomFixtures(rooms);});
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
