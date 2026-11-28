import assert from "node:assert/strict";
import test from "node:test";
import { transmittedRays } from "./refraction.js";

test("a lantern over a still well bends toward the vertical at the surface and a submerged wick cannot light it from above",()=>{
  const surface=[[0,400],[10,400],[20,400]],source=[-90,300,200,1];
  const ray=transmittedRays(surface,source)[1];
  const incident=Math.SQRT1_2,under=ray.slope/Math.hypot(1,ray.slope);
  assert.ok(Math.abs(1.333*under-incident)<1e-6);
  assert.ok(ray.x+60*ray.slope<ray.x+60 && ray.x+60*ray.slope>ray.x+30);
  assert.deepEqual(transmittedRays(surface,[-90,405,200,1]),[null,null,null]);
});

test("a crest on one side of the receiving well focuses the light on its wet boards while the untouched reach keeps its ray",()=>{
  const level=Array.from({length:9},(_,i)=>[i*8,360]);
  const raised=level.map(([x,y])=>[x,x===32?y-5:y]);
  const source=[32,120,210,.9],floor=423;
  const at=r=>r.x+(floor-r.y)*r.slope;
  const flat=transmittedRays(level,source),wet=transmittedRays(raised,source);
  const width=r=>at(r[5])-at(r[3]);
  assert.ok(width(wet)<width(flat)*.7);
  assert.deepEqual(wet[1],flat[1]);
  assert.ok(wet[3].radiance<flat[3].radiance);
});
