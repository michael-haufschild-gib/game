import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { area } from "./seams.js";
import { band,climbOut,dive,onLanding } from "./shore-fixture.mjs";

test("the same quay keeps Mara dry above the water, then wets only her immersed costume when she goes under it",async()=>{
  const g=await onLanding(),j=g.play;
  assert.equal(j.floorY,423);
  assert.equal(j.wetCostumes.snapshot()?.mara??null,null);
  dive(g);
  const underwater=j.wetCostumes.snapshot().mara;
  assert.ok(band(underwater,"shoe")>.70 && band(underwater,"tail")>.65);
  const findings=new Set(j.findings);
  climbOut(g);
  const s=j.save(),fresh=j.wetCostumes.snapshot().mara;
  assert.equal(j.trail.supportScene,-1);
  assert.ok(band(fresh,"tail")>.35 && band(fresh,"shoe")>.3,"the ascent must carry moisture onto dry ground");
  const resumed=await freshJourney(s);
  assert.deepEqual(resumed.wetCostumes.save(),s.wetCostumes);
  for(let i=0;i<300;i++)resumed.tick(1/60);
  const half=resumed.wetCostumes.snapshot().mara;
  assert.ok(band(half,"tail")<band(fresh,"tail") && band(half,"tail")>band(half,"shoe"));
  for(let i=0;i<3100;i++)resumed.tick(1/60);
  assert.equal(resumed.wetCostumes.snapshot()?.mara??null,null);
  assert.deepEqual(resumed.findings,findings);
});

test("Silvio’s immersed boots and lower coat register at his own mill waterline while Mara stands on the high bank",async()=>{
  const g=await enter(29),j=g.play;
  g.wait(2.5);
  assert.equal(j.wasm.guide_get(4),7);
  assert.ok(j.wasm.actor_get(4)<3);
  const clothes=j.wetCostumes.snapshot();
  assert.equal(clothes.mara,null);
  assert.ok(band(clothes.silvio,"shoe")>.70);
  const upper=band(clothes.silvio,"coat",false,0,3),lower=band(clothes.silvio,"coat",false,area-3,area);
  assert.ok(lower>upper+.28,JSON.stringify({upper,lower}));
  const s=j.save(),bad={...s.wetCostumes,mara:[255],silvio:s.wetCostumes.silvio,elapsed:-1};
  const restored=await freshJourney({...s,wetCostumes:bad});
  assert.deepEqual(restored.wetCostumes.save().silvio,s.wetCostumes.silvio);
  assert.equal(restored.wetCostumes.snapshot().mara,null);
  delete s.wetCostumes;
  const original=await freshJourney(s);
  assert.equal(original.wetCostumes.snapshot(),null);
  for(let i=0;i<120;i++)original.tick(1/60);
  assert.ok(band(original.wetCostumes.snapshot().silvio,"shoe")>.70);
});
