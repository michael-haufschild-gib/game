import assert from "node:assert/strict";
import test from "node:test";
import { carpenter } from "./understudy/rehearsal.mjs";
import { enter,freshJourney,physicalWalk } from "../../game/testing/gestures-fixture.mjs";

test("looking past the edge with a sandbag in hand keeps the weight until Mara carries it to the exposed tread",async()=>{
  const g=await enter(2),j=g.play;
  j.trail.resize(340);
  g.grip(1);
  g.wait(3);
  assert.equal(j.input.held,1);
  const before=j.trail.camera, weight=g.item(1), hook=g.item(2);
  const lookY=205;
  j.down(before+100,lookY,20);
  j.move(before-65,lookY+3);
  j.up(j.trail.camera-65,lookY+3);
  g.wait(.7);
  assert.ok(j.trail.camera>=before+150,"the new view must remain while carrying");
  assert.equal(j.input.held,1);
  assert.deepEqual([g.item(1).x,g.item(1).y],[weight.x,weight.y]);
  j.down(j.trail.camera-90,lookY,20);
  j.cancel();
  assert.equal(j.input.held,1,"a cancelled look must leave the bag in hand");
  g.tap(hook.x+22,hook.y);
  assert.ok(g.settle(1));
  assert.equal(j.wasm.save(1),1,"touching the far edge of the timber seats the wet bag on its hook");
  assert.equal(g.item(1).state,2);
});

test("the carpenter's brace, tilted flat and hidden door answer across their painted extent",async()=>{
  const g=await enter(3);
  const brace=g.item(1),flat=g.item(2),door=g.item(4);
  g.tap(brace.x+32,brace.y-58);
  assert.equal(g.play.input.selected,brace.id);
  g.tap(420,406);
  assert.ok(g.settle(brace.id));
  assert.equal(g.play.wasm.save(brace.id),1);
  const installed=g.item(1),current=g.item(2);
  const tip=[current.x+96*Math.sin(current.angle),current.y-96*Math.cos(current.angle)];
  g.tap((installed.x+tip[0])/2,(installed.y+tip[1])/2);
  assert.equal(g.play.input.selected,brace.id,"the sloping installed timber must track its new seat");
  g.play.cancel();
  g.tap(current.x+120*Math.sin(current.angle),current.y-120*Math.cos(current.angle));
  assert.equal(g.play.input.selected,flat.id);
  g.play.cancel();
  g.tap(door.x+48,door.y+27);
  assert.equal(g.play.input.selected,door.id);
  g.settle(door.id);
  assert.match(g.play.narrative,/hinge|brace|mortise/i);
  assert.equal(g.play.findings.has(3),false);
  g.tap(492,406);
  assert.equal(g.play.input.selected,6,"the small open mortise remains selectable alongside the large scene flat");
});

test("two close fittings stay under the same two finger positions while Mara takes the first one in a panned view",async()=>{
  const j=await carpenter(),origin=3*960;
  physicalWalk(j,origin+897);
  j.trail.resize(375);j.trail.pan(origin+900);
  const start=j.trail.camera;
  j.down(origin+878,456,21);j.up(origin+878,456);
  for(let i=0;i<260 && j.input.held===-1;i++)j.tick(1/60);
  assert.ok(j.input.held>=0);
  assert.equal(j.trail.camera,start,"the fixed eye and its receiver stay framed throughout the reach");
  j.down(origin+896,469,21);j.up(origin+896,469);
  for(let i=0;i<500 && j.input.action;i++)j.tick(1/60);
  assert.equal(j.wasm.understudy_read(0),3,"her loop must surround the common iron foot");
  assert.equal(j.trail.camera,start);
});

test("reopening the leftmost and rightmost wings keeps a phone's saved view until the actual screen is rotated",async()=>{
  for(const [scene,center] of [[0,219],[63,690]]){
    const g=await enter(scene),x=g.origin+center;
    g.play.trail.resize(375);g.play.trail.pan(x);
    const j=await freshJourney(g.play.save(),undefined,375);
    assert.equal(j.snapshot(375).cameraX,x);
    const wide=j.snapshot(960);
    assert.equal(wide.cameraX,g.origin+480);
    assert.equal(j.save().cameraX,wide.cameraX);
  }
});
