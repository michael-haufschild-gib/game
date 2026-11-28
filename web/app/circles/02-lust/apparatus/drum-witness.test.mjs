import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";

test("each open mouth and each fitted baffle have their own readable state before the witness can be released",async()=>{
  const first=await enter(13),j=first.play;
  first.inspect(6);assert.match(j.narrative,/red tongue hangs free.*back into the chest/iu);
  first.inspect(7);assert.match(j.narrative,/pale tongue hangs free.*writing desk/iu);
  first.dock(0,7);assert.match(j.narrative,/felt has closed the low mouth/iu);
  first.move(1,552,306);first.dock(3,9);first.move(2,610,348);
  assert.match(j.narrative,/desk paper lies to the left/iu);
  const split=j.snapshot().hammerMarks;
  assert.ok(split[1]<split[0]-.1);
  first.move(2,656,348);assert.match(j.narrative,/both hammer dents meet/iu);
  first.inspect(4);first.wait(2);
  assert.equal(first.item(5).interactive,false,"The silent desk cannot give the name");
  const restored=await freshJourney(j.save()),g=new Gestures(restored,13);
  assert.equal(restored.wasm.meter(9),2);
  g.dock(0,6);assert.match(restored.narrative,/felt has caught on the high mouth/iu);
  g.inspect(4);g.wait(2);g.proof(5);
  assert.match(restored.narrative,/Verri/u);
});

test("moving either side of the common hammer moves only the desk tear, even while its pipe is muffled",async()=>{
  const g=await enter(13);
  g.move(1,552,306);g.dock(3,9);g.dock(0,7);
  g.move(2,603,348);
  const a=g.play.snapshot();
  g.move(2,694,348);
  const b=g.play.snapshot();
  assert.equal(a.hammerMarks[0],b.hammerMarks[0]);
  assert.ok(b.hammerMarks[1]-a.hammerMarks[1]>.4);
  assert.match(g.play.narrative,/desk paper lies to the right/iu);
  assert.equal(g.play.wasm.meter(11),-1);
  assert.ok(b.hammerInk.every(power=>power>.4));
});
