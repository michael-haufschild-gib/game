import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../game/testing/gestures-fixture.mjs";
import { handhold } from "../../game/input/handholds.js";
import { movingFloor } from "../../game/journey/rides.js";

function stroke(g,start,end) {
  g.play.down(g.origin+start[0],start[1],10);
  g.play.move(g.origin+(start[0]+end[0])*.5,(start[1]+end[1])*.5);
  g.play.up(g.origin+end[0],end[1]);
}
function openValve(g) {
  stroke(g,[547,324],[547,386]);
  assert.equal(g.play.input.selected,2);
  assert.ok(g.settle(2));
  assert.ok(g.play.wasm.meter(2)>.94,"a downward pull on the high side lifts the opposite gate");
}
function clearGlass(g) {
  const p=handhold(4,g.item(0)),mouth=g.item(8);
  stroke(g,[p.x,p.y],[mouth.x,mouth.y]);
  assert.equal(g.play.input.selected,0);
  assert.ok(g.settle(0));
  assert.match(g.play.narrative,/weed threaded with red wool/u);
}
function walkAcross(g) {
  const play=g.play, d=movingFloor(play.wasm,g.scene);
  assert.ok(d && d.right>d.left);
  const dest=play.trail.gate+57;
  play.down(dest,423,10);play.up(dest,423);
  assert.equal(play.solved,false,"a remote tap cannot clear the room");
  for(let i=0;i<1800 && !play.solved;i++)play.tick(1/60);
  assert.ok(play.solved);
  assert.equal(play.trail.supportScene,g.scene);
  assert.ok(play.trail.x>d.left && play.trail.x<d.right);
  assert.ok(Math.abs(play.floorY-d.y0)<3,"the sole bears on the same painted upper rail");
}
test("a clean upper mouth gives a distinct failure; the lower wool and shoal remain legible across a save up to the foot crossing",async()=>{
  const g=await enter(4);
  g.dock(0,7);
  assert.match(g.play.narrative,/upper mouth.*clean/u);
  assert.equal(g.play.wasm.save(5),0);
  g.wait(1.5);
  openValve(g);
  g.move(1,379,278);g.wait(4);
  g.move(3,642,g.play.wasm.meter(7));g.wait(.5);
  assert.equal(movingFloor(g.play.wasm,4),null,"level water cannot lift a blocked float");
  const saved=await freshJourney(g.play.save()),r=new Gestures(saved,4);
  clearGlass(r);r.wait(2);
  assert.ok(Math.abs(saved.wasm.meter(8)-saved.wasm.meter(4))<2.5);
  walkAcross(r);
});
test("Mara can walk over the settled stair without having to inspect its final tread",async()=>{
  const g=await enter(2);
  g.dock(1,2);g.wait(2);g.inspect(5);
  assert.equal(movingFloor(g.play.wasm,2),null);
  g.dock(0,3);g.wait(2);
  walkAcross(g);
});
