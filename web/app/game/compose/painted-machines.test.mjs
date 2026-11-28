import assert from "node:assert/strict";
import test from "node:test";
import { castOff, divide, head, help } from "../../circles/07-violence/ashwood/rehearsal.mjs";
import { enter,by as beside } from "../testing/gestures-fixture.mjs";
import { handhold, hitProp } from "../input/handholds.js";
import { lustDistance } from "../../circles/02-lust/apparatus/hit-shapes.js";
import { wrathDistance } from "../../circles/05-wrath/apparatus/hit-shapes.js";
import { violenceDistance } from "../../circles/07-violence/apparatus/hit-shapes.js";
import { fraudDistance } from "../../circles/08-fraud/apparatus/hit-shapes.js";
import { ashwoodDistance } from "../../circles/07-violence/ashwood/hit-shapes.js";
import { breakwaterDistance } from "../../circles/09-treachery/breakwater/hit-shapes.js";

const cast=[
  ["Lust",7,lustDistance,[[0,454,272],[0,370,315],[1,622,296],[2,535,293],[0,353,260],[8,452,370],[2,713,323]]],
  ["Wrath",28,wrathDistance,[[1,311,400],[2,487,285],[4,470,361],[1,359,360],[2,556,393],[7,470,373],[5,605,329]]],
  ["Violence",42,violenceDistance,[[3,38,0,true],[0,495,350],[0,432,277],[6,556,269],[4,595,349],[0,314,419],[2,577,303]]],
  ["Fraud",49,fraudDistance,[[3,420,300],[0,376,364],[0,432,325],[0,440,354],[0,-14,-2,true],[4,560,296],[2,496,330]]],
];
function sample(prop,row){
  const [,x,y,rotate]=row;
  if(!rotate)return [x,y];
  const c=Math.cos(prop.angle),s=Math.sin(prop.angle);
  return [prop.x+c*x-s*y,prop.y+s*x+c*y];
}
async function assertMachine(scene,distance,row){
  const g=await enter(scene),s=g.play.snapshot(),p=g.item(row[0]);
  const [x,y]=sample(p,row),tag="scene "+scene+" prop "+p.id;
  assert.ok(distance(p,s.props,x,y,s)<2,"The measured painted face misses "+tag);
  const h=handhold(scene,p);
  assert.ok(Math.min(Math.hypot(x-p.x,y-p.y),Math.hypot(x-h.x,y-h.y))>5,"The sample only touched an old anchor at "+tag);
  g.tap(x,y);
  assert.equal(g.play.input.selected,p.id,"Touching the painted material must send Mara to "+tag);
}
for(const [chapter,start,distance,rows] of cast){
  test("a touch on the drawn material selects the intended mechanism in all seven rooms of "+chapter,async()=>{
    for(const [i,row] of rows.entries())await assertMachine(start+i,distance,row);
  });
}

test("opaque silk yields its position after Mara trims it and a nearby clear gap stays open",async()=>{
  const g=await enter(8),s=g.play.snapshot(),sail=s.props[0];
  assert.ok(lustDistance(sail,s.props,398,344,s)<2);
  assert.ok(lustDistance(sail,s.props,398,306,s)>9);
  g.tap(370,315);g.tap(403,304);
  assert.equal(g.item(0).y,sail.y,"Mara cannot trim the sail from across the room");
  assert.ok(g.settle(0),"Her hands must take the sheet at the working tail");
  const after=g.play.snapshot();
  assert.ok(g.item(0).y<sail.y-35);
  assert.ok(lustDistance(g.item(0),after.props,398,344,after)>24,"Old silk became empty air");
});
test("inside the mill rim, spoke gaps are empty and the paddle joint wins over its backing iron",async()=>{
  const g=await enter(29),s=g.play.snapshot(),wheel=s.props[2];
  const angle=wheel.angle+Math.PI*.1-Math.PI/2;
  const x=wheel.x+18*Math.cos(angle),y=wheel.y+18*Math.sin(angle);
  assert.ok(wrathDistance(wheel,s.props,x,y,s)>3,"A finger can pass between two spokes");
  g.tap(g.item(1).x,g.item(1).y);
  assert.equal(g.play.input.selected,1,"The loose paddle's wrist must win where it sits on its cleat");
});
test("the hydraulic window and sight glass accept their upper panes, while open wall remains clear",async()=>{
  const fork=await enter(43),s=fork.play.snapshot(),glass=s.props.find(v=>v.kind===1105);
  assert.equal(ashwoodDistance(glass,s.props,766,317),0);
  assert.ok(ashwoodDistance(glass,s.props,746,318)>10);
  fork.tap(766,317);assert.equal(fork.play.input.selected,glass.id);
  const quay=await enter(49),p=quay.play.snapshot().props.find(v=>v.kind===1106);
  quay.tap(181,305);assert.equal(quay.play.input.selected,p.id);
});
test("the oak lid picks up by its free end and its former footprint clears after it is pinned on the ice",async()=>{
  const g=await enter(59),props=g.play.snapshot().props,p=props.find(v=>v.kind===1302);
  const x=p.x+74*Math.cos(-1.03),y=p.y+74*Math.sin(-1.03);
  const initial=hitProp(g.play.wasm,59,x,y,5,g.play);
  assert.equal(initial?.prop.id,p.id);
  g.tap(x,y);g.tap(732,379);
  assert.ok(g.settle(p.id),"Mara must physically set the board on its two end dogs");
  const s=g.play.snapshot(),laid=g.item(p.id);
  assert.equal(laid.state,2);
  assert.ok(breakwaterDistance(laid,s.props,x,y,s)>70);
  assert.equal(breakwaterDistance(laid,s.props,846,421,s),0);
});

test("a rising working punt takes Nella’s catch through her hand and leaves open water when she rows away",async()=>{
  const initial=await enter(46),play=initial.play;
  head(play);help(play,2);
  const g=beside(play,44,211),id=g.play.snapshot().props.find(p=>p.kind===1102).id;
  const s=play.ashwood.snapshot(44),x=170,y=407-32*s.water[3];
  g.tap(x,y);assert.equal(play.input.selected,id);
  g.settle(id);assert.ok(play.wasm.ashwood_read(8)&1,"Nella should be carrying her nursery catch");
  divide(play,.24);castOff(play);
  assert.equal(play.wasm.ashwood_read(9),1);
  const bank=beside(play,44,211),room=play.ashwood.snapshot(44);
  assert.ok(ashwoodDistance(bank.item(id),play.snapshot().props,x,y,{ashwood:room})>13,"Only her fixed latch remains");
  bank.tap(x,y);
  assert.notEqual(play.input.selected,id,"Tapping the empty forebay must not summon Nella");
});
