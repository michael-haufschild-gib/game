import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../../game/testing/gestures-fixture.mjs";

test("the wheel's reading follows the cork clearing and returning after Mara lets go",async()=>{
  const g=await enter(6),j=g.play;
  g.move(0,441,373);g.inspect(1);g.dock(4,1);
  assert.match(j.narrative,/iron in front/);
  g.move(5,363,390);
  g.wait(5);
  assert.ok(j.wasm.meter(9)>=39);
  assert.match(j.narrative,/drawn the iron clear/);
  g.move(5,363,408);
  g.inspect(1);
  const inspection=j.narrative;
  g.wait(28);
  assert.ok(j.wasm.meter(9)<39);
  assert.equal(j.narrative,inspection,"the lowering float must leave Mara's newer inspection alone");
});

test("a dry jam, a missed shadow and a tilted loaded beam name different obstructions to the same bench",async()=>{
  const g=await enter(6),j=g.play;
  g.move(0,650,373);
  assert.equal(j.wasm.meter(8),1);
  assert.match(j.narrative,/tight against dry iron/);
  g.move(5,363,350);g.wait(2);
  assert.equal(j.wasm.meter(8),0);
  g.move(0,419,373);
  assert.match(j.narrative,/falls short/);
  g.move(0,441,373);
  assert.match(j.narrative,/falls into its bright mate/);
  g.inspect(1);g.dock(4,1);g.wait(1);
  g.move(0,697,373);
  assert.match(j.narrative,/stands proud/);
  assert.equal(g.item(6).interactive,false);
  g.dock(2,8);g.wait(2);g.move(0,697,373);
  assert.match(j.narrative,/damp paper has fallen open/);
  g.proof(6);
});
