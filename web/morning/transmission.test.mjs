import assert from "node:assert/strict";
import test from "node:test";
import { streetLamps } from "./transmission.js";
import { openingSpan } from "./opening.js";

test("each gap admits its own strip of the courtyard and closes back to the one upright painted street",()=>{
  assert.deepEqual(streetLamps(0),[]);
  const first=streetLamps(Math.PI/3),edge=streetLamps(Math.PI/2);
  assert.equal(first.length,4);
  for(let i=0;i<first.length;i++){
    const light=first[i],span=openingSpan(light.y);
    assert.ok(Math.abs(light.x-light.width-span[0])<.0001 && Math.abs(light.x+light.width-span[1])<.0001);
    assert.ok(light.height<edge[i].height*.56,"turning a leaf edge-on opens the strip above its axis");
    assert.ok(light.power<edge[i].power*.60);
  }
  assert.ok(first[0].width<first[1].width*.68,"the first light must fit inside the arch crown");
  const street=streetLamps(Math.PI);
  assert.equal(street.length,1);
  assert.ok(street[0].height>140 && street[0].power>.7);
});
