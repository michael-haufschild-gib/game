import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../../../game/testing/gestures-fixture.mjs";
import { handhold,hitProp } from "../../../game/input/handholds.js";
import { describe } from "../../../game/journey/machine.js";
import { placedSound } from "../../../scenery/terrain/contacts.js";
import { hookToTip } from "./rehearsal.mjs";

test("Mara can take a nested bowl or move its bronze hanger without grabbing the object behind it",async()=>{
  const g=await enter(21),j=g.play;
  const pick=(x,y)=>hitProp(j.wasm,21,x,y,17,j)?.prop.id;
  const port=g.item(0),box=g.item(3),ear=handhold(21,port);
  assert.equal(pick(box.x,box.y-8),3);
  assert.equal(pick(ear.x,ear.y),0);
  const dish=g.item(1);
  g.move(4,dish.x,dish.y+13);g.wait(2);
  const bowls=g.item(4),hook=handhold(21,g.item(1));
  assert.match(describe(bowls,21),/stapled.*grey.*blue/u);
  assert.equal(pick(bowls.x,bowls.y-15),4);
  assert.equal(pick(hook.x,hook.y),1);
  assert.equal(placedSound({propKind:303,load:.88,worldX:8})[0],"material/crock");
  assert.equal(placedSound({propKind:303,seated:true,load:.88,worldX:8})[0],"folio/nested");
});

test("an actual touch on the biased fold tells the visitor what spoiled the comparison",async()=>{
  const g=await enter(21),j=g.play;
  hookToTip(g,1);
  const pan=g.item(1);g.move(4,pan.x,pan.y+13);g.wait(3);
  const box=g.item(3),fold=g.item(5);
  assert.ok(fold.interactive && fold.x<box.x-24);
  const paperX=Math.min(box.x-23,fold.x+5);
  g.tap(paperX,fold.y+1);
  assert.equal(j.input.action.id,5);
  g.settle(5);
  assert.ok(!j.solved);
  assert.match(j.narrative,/runner.*paper.*different distances/u);
  assert.equal(j.snapshot().weighing.compared,false);
  assert.equal(hitProp(j.wasm,21,box.x-12,box.y+7,8,j)?.prop.id,3);
});
