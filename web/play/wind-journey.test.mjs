import assert from "node:assert/strict";
import test from "node:test";
import { enter, enterFresh } from "./gestures-fixture.mjs";

test("Mara reaches the vane’s painted tail before the scarf can cross, and later launches the reefed loaded cart", async () => {
  const flags = await enter(7);
  const start = flags.item(0);
  const action = flags.grip(0);
  assert.ok(action.rigged);
  flags.tap(498, 247);
  flags.wait(0.2);
  assert.equal(flags.item(0).x, start.x);
  flags.settle(0);
  flags.inspect(1);
  flags.wait(4);
  flags.proof(2);
  const cart = await enter(8);
  cart.move(0, 403, 322);
  cart.move(1, 335, 394);
  cart.inspect(2);
  cart.wait(6);
  cart.proof(3);
});

test("Mara connects the open speaking branch and then shifts two real weights until a doubled shadow becomes stationary", async () => {
  const branch = await enter(9);
  branch.dock(0, 4);
  branch.move(1, 632, 351);
  branch.dock(2, 3);
  branch.wait(1);
  branch.proof(3);
  const gauze = await enter(10);
  gauze.move(2, 568, 308);
  gauze.move(3, 391, 382);
  gauze.dock(0, 5);
  assert.match(gauze.play.narrative,/near hem hangs heavy/u);
  assert.equal(gauze.item(4).interactive, false);
  gauze.dock(1, 6);
  assert.match(gauze.play.narrative,/each lower hem|Each hem carries/u);
  gauze.wait(2);
  gauze.proof(4);
});

test("a cleated chest, mended bellows and corrected drum order each leave evidence within reach", async () => {
  const lift = await enter(11);
  lift.move(0, 373, 335);
  lift.wait(3);
  lift.inspect(1);
  lift.dock(2, 5);
  lift.inspect(1);
  lift.move(0, 373, 298);
  lift.wait(3);
  lift.proof(3);
  const organ = await enter(12);
  organ.dock(0, 4);
  organ.move(1, 438, 377);
  organ.move(2, 573, 388);
  organ.wait(4);
  organ.proof(3);
  const recorder = await enter(13);
  recorder.dock(0, 6);
  recorder.move(1, 552, 306);
  recorder.move(2, 656, 348);
  recorder.dock(3, 9);
  recorder.inspect(4);
  recorder.wait(2);
  recorder.proof(5);
  assert.match(recorder.play.snapshot().narrative, /Verri/u);
});

test("the high batten and either skirt can carry both leads and let Mara independently recover either weight",async()=>{
  for(const [pocket,line] of [[7,/high batten/u],[5,/Both leads pull on the near hem/u],[6,/Both leads are on the far skirt/u]]){
    const g=await enterFresh(10);
    g.move(2,568,308);g.dock(0,pocket);g.dock(1,pocket);
    assert.match(g.play.narrative,line);
    assert.ok(g.item(1).x-g.item(0).x>25);
    g.dock(0,pocket===6?5:6);
    assert.ok(Math.hypot(g.item(0).x-g.item(1).x,g.item(0).y-g.item(1).y)>30);
    g.move(1,349,402);
    assert.equal(g.item(1).state,0);
  }
});
