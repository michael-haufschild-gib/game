import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../../game/testing/gestures-fixture.mjs";
import { Matter } from "./matter.js";
import { sourcesOf } from "./sources.js";

function frame(g,local){
  const state=g.play.snapshot(),center=g.origin+local;
  return {state:{...state,dt:1/60},view:{center,x:center-185,w:370}};
}
function fall(air,g,x,y,kind="rain",options={}){
  air.emit(kind,g.origin+x,y,{vy:110,vertical:true,...options});
  return air.particles.at(-1);
}
function run(air,frame,count){
  for(let i=0;i<count;i++)air.update(frame.state,frame.view);
}
function move(w,id,x,y){w.grab(id);w.drag_to(x,y);w.release();}
function quiet(w,x){w.surface_reset();w.surface_follow(x);}
function wake(w,x){
  for(let i=0;i<4;i++)w.surface_tick(1/60);
  return Math.abs(w.surface_height(x));
}
test("the ferry intercepts a raindrop, then its departing keel uncovers the same living water",async()=>{
  const g=await enter(28),w=g.play.wasm,scene=frame(g,355);
  const x=g.origin+341,air=new Matter(w);
  quiet(w,x);
  const deck=scene.state.ride;
  const drop=fall(air,g,341,Math.min(deck.y0,deck.y1)-2);
  run(air,scene,4);
  assert.equal(drop.kind,"bead");assert.equal(drop.anchor,"28/deck");
  assert.equal(wake(w,x),0,"A drop on wood cannot send a wave through the hull");
  move(w,0,w.prop(5,1),w.prop(5,2));move(w,1,w.prop(1,1),w.prop(3,2)-4);w.inspect(2);
  for(let i=0;i<190;i++)w.step(1/60);
  const open=frame(g,355);
  assert.ok(open.state.ride.left>x+40,"The true native support has sailed clear");
  const rain=fall(air,g,341,393);
  run(air,open,5);
  assert.equal(rain.kind,"ring");assert.ok(wake(w,x)>.008);
  const spark=fall(air,g,341,394,"cinder",{heat:.9});
  run(air,open,5);
  assert.equal(spark.kind,"steam");
});
test("the fly rope's change in native draught carries the same airborne fibre a different distance",async()=>{
  const g=await enter(11),open=frame(g,96),tail=g.play.snapshot().props.find(p=>p.kind===1600);
  const travel=scenery=>{
    const a=new Matter(g.play.wasm);
    const strand=fall(a,g,94,156,"lint",{vy:1,vertical:false});
    run(a,scenery,54);
    assert.equal(strand.anchor,null);
    return g.origin+94-strand.x;
  };
  const before=travel(open);
  g.move(tail.id,tail.x,343);
  const after=travel(frame(g,96));
  assert.ok(before>25 && after>3 && before>after*2,"The reef must ease the same westward draft");
});
test("ash settles on the actual roof, follows its pitched canvas and travels down when it is rinsed",async()=>{
  const g=await enter(44),w=g.play.wasm,air=new Matter(w),base=frame(g,480);
  const tip=base.state.props[5],x=(453+tip.x)/2,y=(263+tip.y)/2;
  const flake=fall(air,g,x,y-1,"ash",{vy:36});
  const spark=fall(air,g,x,y+2,"cinder",{vy:-75,heat:.9});
  run(air,base,6);
  assert.equal(flake.anchor,"44/canopy/2");
  assert.equal(spark.kind,"coal");assert.ok(spark.y>flake.y,"The upward spark must die on the underside of the same cloth");
  const startY=flake.y,startX=flake.x;
  move(w,0,403,403);move(w,1,404,377);
  const rinsed=frame(g,480);
  run(air,rinsed,1);
  assert.ok(flake.y>startY+8 && Math.abs(flake.x-startX)<2,"A lodged flake must move with the timber");
  run(air,rinsed,45);
  assert.ok(flake.x>startX+7,"Native runoff must carry the ash farther along the inclined cloth");
});
test("rain parts with the painted feast, runs down the moved cloth and meets the actual supper bowl",async()=>{
  const g=await enter(14),w=g.play.wasm,air=new Matter(w);
  const shut=frame(g,478),first=fall(air,g,455,226);
  run(air,shut,30);
  assert.equal(first.kind,"bead");assert.ok(first.anchor.startsWith("14/feast"));
  move(w,0,516,256);move(w,1,452,304);move(w,2,w.meter(4),403);
  g.wait(2);
  const open=frame(g,480),second=fall(air,g,455,275),fill=w.meter(1);
  const field=open.state.basins[0];
  w.basin_step(field.key,52,0,1/30);w.basin_step(field.key,52,field.depth,1/30);
  assert.ok(Array.from(field.height).every(n=>n===0));
  run(air,open,190);
  assert.equal(second.kind,"ring","The directed drip must fall inside the real moving bowl");
  assert.equal(w.meter(1),fill,"Visible impacts cannot create puzzle stock");
  w.basin_step(field.key,52,field.depth,1/30);
  assert.ok(Array.from(field.height).some(n=>Math.abs(n)>.001));
});
test("only exposed flames emit cinders, and reduced motion stops weather before it can disturb a basin",async()=>{
  const g=await enter(9),air=new Matter(null),q=frame(g,510);
  const room=q.state.locations.find(r=>r.scene===9),origin=room.origin;
  room.practicals=[[505,288,112,.7,1],[517,296,90,1,0]];
  const fires=sourcesOf([room],q.view).filter(s=>s.kind==="cinder");
  assert.ok(fires.some(s=>Math.abs(s.x-origin-505)<2));
  assert.ok(fires.every(s=>Math.abs(s.x-origin-517)>2));
  const rise=flame=>{
    room.practicals=[[505,288,112,.9,flame]];
    const trial=new Matter(null);
    const mote=fall(trial,g,505,274,"flour",{vy:0,vertical:false});
    run(trial,q,35);
    return mote.y;
  };
  assert.ok(rise(1)<rise(0)-4,"A working flame must loft the neighbouring flour; cold light cannot");
  // This room holds no declared air, so the working flame's cinders are the weather.
  room.practicals=[[505,288,112,.9,1]];
  run(air,q,140);assert.ok(air.particles.length>0);
  run(air,{...q,state:{...q.state,reducedMotion:true}},8);
  assert.deepEqual(air.particles,[]);
});
