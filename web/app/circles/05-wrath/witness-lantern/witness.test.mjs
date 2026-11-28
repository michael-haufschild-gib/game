import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { bearing,cuffExposure,rayReaches } from "./fit.js";
import { setLantern } from "./rehearsal.mjs";

test("the light and both moving sight plates have to pass the actual cuff before Ada can read it",async()=>{
  const {g,arrival,announced,lowWater,listing,reading}=await setLantern();
  assert.deepEqual([arrival,announced,lowWater].map(r=>cuffExposure(r.sample)),[0,0,0],
    "pinning the known rubbing in the high show light or directing the hood at a sunken sight should leave the hand unreadable");
  assert.ok(cuffExposure(listing.sample)<.5 && !listing.sample.props[4].interactive,
    "the low-side plumb closes over the cuff even at the right water height");
  assert.ok(cuffExposure(reading.sample)>.9 && reading.sample.props[4].interactive,
    "the fingers and the caught sleeve should both be exposed and within reach");
  const f=bearing(reading.sample);
  assert.ok(rayReaches(f,653,359) && !rayReaches(f,653,329),"the reading light must miss the dry margin");
  g.grip(8);
  for(let frames=0;frames<2400 && !g.play.input.action?.held;frames++)g.play.tick(1/60);
  assert.equal(g.item(8).state,1,"her hand should have gripped the mounted sheet");
  assert.equal(g.play.save().deposition[0],2,"the physical grip can precede the committed move");
  assert.equal(cuffExposure(g.play.snapshot()),0,"the beam must fall on bare cloth while she holds the rubbing");
  g.tap(555,387);g.settle(8);
  assert.equal(cuffExposure(g.play.snapshot()),0,"taking the paper to her belt removes its image");
  const back=new Gestures(await freshJourney(g.play.save()),34);
  assert.equal(back.item(8).state,0);back.dock(8,9);back.proof(4);
  const filed=await freshJourney(back.play.save());
  const stage=filed.snapshot();
  assert.ok(stage.drama.witnessPrint && cuffExposure(stage)===0,
    "after reopening Ada holds the evidence and the lantern falls on bare muslin");
});
