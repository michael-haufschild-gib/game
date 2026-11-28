// Run explicitly with node --max-old-space-size=128 --test --test-concurrency=1 web/app/game/testing/rehearsal.mjs.
// Every chapter's existing causal checks play on one route. Each circle boundary
// reloads the real checkpoint into a fresh Wasm instance.
import assert from "node:assert/strict";
import test from "node:test";
import { Campaign } from "./campaign-fixture.mjs";
import { freshJourney, throughRoute } from "./gestures-fixture.mjs";
import { hearBina, hearVera } from "../../arcs/andri/rehearsal.mjs";
import { hearEnding } from "../../arcs/chorus/gesture-fixture.mjs";
import { Gestures } from "./gestures-fixture.mjs";

const campaign=new Campaign(await freshJourney());
await campaign.open();
throughRoute(campaign);
for (const chapter of ["house","wind","kitchen","ledger","river","heresy","violence","fraud","ice"]) {
  await import("./"+chapter+"-journey.test.mjs");
}
test("all 63 findings, the six witnesses’ second thoughts and Ada's daylight reading survive a new page",async()=>{
  const play=campaign.play;
  assert.equal(play.scene,63);
  assert.deepEqual(play.findings,new Set(Array.from({length:63},(_,i)=>i)));
  assert.deepEqual(play.drama.visits,new Set(["punch","singer","ledger","spoon-tune","wrist","fish"]));
  assert.ok(play.playtest().observedFromOpening);
  const reopened=await freshJourney(play.save());
  assert.equal(reopened.scene,63);
  assert.deepEqual(reopened.findings,play.findings);
  assert.equal(reopened.snapshot().drama.resting,true);
  assert.equal(reopened.snapshot().narrative,"Ada turns the page.");
  assert.deepEqual(reopened.drama.visits,play.drama.visits);
  const hearing=new Gestures(reopened,63);
  hearBina(hearing);
  hearVera(hearing);
  assert.match(reopened.narrative,/Vera Andri was last seen below/u);
  hearEnding(hearing,1);
});
