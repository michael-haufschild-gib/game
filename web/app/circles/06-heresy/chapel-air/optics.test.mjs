import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "../../../game/testing/gestures-fixture.mjs";
import { beamTransmission,sectionAt,shaftExposure } from "./grid.js";
import { readingAperture } from "./lamp.js";

test("a clipped strip lands at the native centroid while the smoke along the approach still intercepts its light",async()=>{
  const g=await enter(36);
  g.dock(4,6);g.move(2,687,365);g.move(0,603,217);g.move(1,414,372);
  g.move(3,373,316.466208);g.wait(4);
  const s=g.play.snapshot(),pencil=readingAperture(s);
  const delivered=sectionAt(pencil,324);
  assert.ok(delivered.gain>.69 && delivered.gain<.73,"the edge of the wide beam intersects part of the burned hole");
  assert.ok(Math.abs(delivered.center+319-s.chapelSpot)<.001);
  assert.ok(Math.abs(s.chapelSpot-s.shadowX)>3,"the clipped centroid separates from the unconstrained aim on the card");
  assert.ok(Math.abs(shaftExposure(pencil,324,delivered.center)-s.seatShadowX)<.0001);
  assert.equal(shaftExposure(pencil,324,s.shadowX-319),0);
  const midway=sectionAt(pencil,157);
  assert.ok(shaftExposure(pencil,157,midway.center)>.4);
  const ray=pencil.transmission;
  assert.equal(beamTransmission(ray,331),1);
  assert.ok(Math.abs(beamTransmission(ray,335)-(1+ray[1])*.5)<1e-6);
  assert.ok(Math.abs(beamTransmission(ray,653)-(ray[14]+ray[15])*.5)<1e-6);
  assert.equal(beamTransmission(ray,724),ray.at(-1));
  g.move(3,373,325);
  const blind=readingAperture(g.play.snapshot());
  assert.equal(shaftExposure(blind,324,delivered.center),0);
  assert.ok(shaftExposure(blind,157,157*blind.slope)>.4,"closing the optical path at the page must still leave the approaching light in the air");
});
