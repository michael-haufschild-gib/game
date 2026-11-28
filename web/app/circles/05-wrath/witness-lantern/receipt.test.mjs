import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { propName } from "../../../game/journey/machine.js";

function touch(g,x,y){
  g.play.down(g.origin+x,y,22);
  g.play.up(g.origin+x,y);
  return g.play.snapshot().action?.propId;
}
function until(g,done,reason){
  for(let t=0;t<2400 && !done();t++)g.play.tick(1/60);
  assert.ok(done(),reason);
}
function steady(g){
  g.dock(3,5);
  g.move(0,406.5,380);
  g.move(1,472,369.5);
  g.wait(4);
}

test("a thumb can lift the margin or read the stitched cuff without picking the boat beneath either",async()=>{
  const g=await enter(34);
  assert.ok(g.item(8).visible && !g.item(7).visible && !g.item(4).visible);
  assert.match(g.play.narrative,/fist.*lantern/iu);
  steady(g);
  g.dock(8,9);
  assert.match(g.play.narrative,/still in shadow/u);
  assert.equal(propName(g.item(8),34),"Pinned rubbing");
  assert.equal(touch(g,666,367),8,"an unlit upper sheet can be removed at its edge");
  g.play.cancel();
  g.move(2,378,371);
  const restarted=await freshJourney(g.play.save());
  const back=new Gestures(restarted,34);
  assert.ok(back.item(4).interactive && back.item(8).visible && !back.item(7).visible);
  assert.equal(touch(back,619,343),8,"the accessible left corner releases the physical sheet");
  until(back,()=>restarted.input.action?.held,"Mara must walk to the corner and take the sheet in her own hand");
  assert.equal(back.item(8).state,1);
  assert.ok(!back.item(4).visible,"the clasp cannot be read while the sheet is off the spring");
  restarted.cancel();
  back.wait(2);
  assert.ok(back.item(4).visible,"letting go puts the sheet back on the spring under the readable clasp");
  assert.equal(touch(back,667,367),4,"the illuminated stitch is on top of the removable sheet");
  back.settle(4);
  assert.equal(restarted.save().deposition[0],3);
  assert.match(restarted.narrative,/still holding his sleeve/u);
  assert.ok(!back.item(8).visible && !back.item(4).visible && !back.item(7).visible);
  assert.equal(back.item(7).state,2);
});
