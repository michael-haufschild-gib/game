import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney } from "../../game/testing/gestures-fixture.mjs";
import { doorProp, jettyPlank, matingHandhold, pileBrace, rodEnds, traversePost } from "./mating.js";

function stroke(g,id,target,aligned=false){
  const p=g.item(id),socket=g.item(target),hand=matingHandhold(g.scene,p);
  const x=socket.x+(aligned?hand.x-p.x:0),y=socket.y+(aligned?hand.y-p.y:0);
  g.play.down(g.origin+hand.x,hand.y,5);
  assert.equal(g.play.input.selected,id,"The wrist on the shaft must select the timber");
  g.play.move(g.origin+(hand.x+x)/2,(hand.y+y)/2);
  g.play.up(g.origin+x,y);
  assert.ok(g.settle(id),"Mara must take the weight and place the working end");
}
const at=p=>[p.x,p.y];
const length=([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test("the rod's visible brass pin and both joints coincide when the usher changes leverage",async()=>{
  const g=await enter(5);
  g.move(3,365,312);
  g.move(0,531.7,323.7);
  g.move(1,406,397);
  assert.equal(g.item(1).state,0);
  assert.deepEqual(rodEnds(g.item(1))[0],[322,402],"The dropped rod must settle with its grip above the boards");
  stroke(g,1,5);
  assert.equal(g.play.wasm.save(1),2);
  assert.deepEqual(rodEnds(g.item(1))[1],at(g.item(5)));
  stroke(g,1,6,true);
  assert.equal(g.play.wasm.save(1),1);
  assert.deepEqual(rodEnds(g.item(1))[1],at(g.item(6)));
});

test("the jetty plank retains its length on all three piles as the separate listening tray slides",async()=>{
  const g=await enter(31);
  const original=length(jettyPlank(g.item(1)));
  for(const pile of [4,5,6]){
    stroke(g,1,pile,pile===5);
    const ends=jettyPlank(g.item(1));
    assert.deepEqual(ends[0],at(g.item(pile)));
    assert.ok(Math.abs(length(ends)-original)<.001);
  }
  const fixed=jettyPlank(g.item(1));
  g.move(0,340,402);
  assert.deepEqual(jettyPlank(g.item(1)),fixed);
  stroke(g,2,7,true);
  assert.deepEqual(pileBrace(g.item(2))[0],at(g.item(7)));
  const again=await freshJourney(g.play.save());
  const props=again.snapshot().props;
  assert.deepEqual(jettyPlank(props[1]),fixed);
  assert.deepEqual(pileBrace(props[2])[0],at(props[7]));
});

test("the travelling post's foot stays on the moving trolley and cannot bypass the far lock",async()=>{
  const g=await enter(47);
  stroke(g,0,9);
  assert.equal(g.item(0).state,0);
  stroke(g,0,6,true);
  assert.deepEqual(traversePost(g.item(0))[0],at(g.item(6)));
  g.move(1,367,405);
  g.dock(2,8);
  stroke(g,0,7);
  const before=g.item(3).x;
  g.move(3,635,373);
  assert.ok(g.item(3).x>before+45);
  assert.deepEqual(traversePost(g.item(0))[0],at(g.item(3)));
  g.move(4,674,377);
  g.move(3,635,373);
  stroke(g,0,9);
  assert.deepEqual(traversePost(g.item(0))[0],at(g.item(9)));
  g.proof(5);
});

test("offering the top of the door brace presses its heel to the floor only when both leaves can bear it",async()=>{
  const g=await enter(48);
  stroke(g,3,9);
  assert.equal(g.item(3).state,0,"The timber cannot pierce the shut door");
  g.dock(1,8);
  g.move(2,518,405);
  g.move(0,398,377);
  g.wait(5);
  stroke(g,3,9,true);
  const [head,foot]=doorProp(g.item(3));
  assert.equal(g.item(3).state,2);
  assert.deepEqual(head,at(g.item(9)));
  assert.ok(Math.abs(foot[1]-417)<.01,"The braced heel must bear on the lower sill");
  g.move(2,518,343);
  g.wait(2);
  assert.ok(g.item(4).interactive && g.item(5).interactive);
});
