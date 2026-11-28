import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { afterBellBarrier } from "./drum-words.js";

function press(g){g.inspect(4);g.wait(2);}
function fit(g){
  g.move(1,552,306);g.move(2,659,348);g.dock(0,6);
}
function finger(g,x,y,radius){
  g.play.down(g.origin+x,y,radius);g.play.up(g.origin+x,y);
}
test("the near leather takes the fingertip over the mounted paper but leaves the exposed right cheek of the drum free",async()=>{
  const g=await enter(13);fit(g);press(g);
  finger(g,535.2,309,21.15);
  assert.equal(g.play.snapshot().action.propId,3);
  g.play.cancel();
  finger(g,574,307,21.15);
  assert.equal(g.play.snapshot().action.propId,4);
  g.settle(4);
  g.wait(.35);
  assert.ok(g.play.wasm.meter(0)>0 && g.play.wasm.meter(0)<1,"The exposed right cheek turns the papers");
});
test("the leather can be lifted from the cylinder after an aligned backwards reading; the next turn frees the eye",async()=>{
  const g=await enter(13);fit(g);press(g);
  const w=g.play.wasm;
  assert.equal(g.item(2).state,2);
  assert.match(afterBellBarrier(w),/nib scraped twice before the hammer/u);
  assert.equal(g.item(5).interactive,false);
  finger(g,535.5,323.5,21.2);
  assert.equal(g.play.snapshot().action.propId,3,"a finger on the crossed leather may lift it off the driving wheel");
  g.tap(584,345);assert.ok(g.settle(3));
  assert.equal(w.meter(8),1);
  assert.equal(w.meter(0),0);
  press(g);
  const resumed=new Gestures(await freshJourney(g.play.save()),13);
  assert.match(afterBellBarrier(resumed.play.wasm),/hook has lifted out of the flax eye/u);
  assert.equal(resumed.item(5).interactive,true);
  assert.equal(resumed.play.solved,false);
  resumed.proof(5);assert.match(resumed.play.narrative,/Verri/u);
});
test("Mara resting a hand on a registered paper leaves the witnessed turn in place; displacing it clears the turn",async()=>{
  const g=await enter(13);fit(g);g.dock(3,9);press(g);
  g.grip(2);g.wait(4);
  assert.equal(g.item(2).state,1);
  assert.equal(g.play.wasm.meter(0),1);
  const same=g.item(2);
  g.tap(same.x,same.y+6);assert.ok(g.settle(2));
  assert.equal(g.item(5).interactive,true);
  g.move(2,same.x-14,same.y);
  assert.equal(g.play.wasm.meter(0),0);
  assert.equal(g.item(5).interactive,false);
});
