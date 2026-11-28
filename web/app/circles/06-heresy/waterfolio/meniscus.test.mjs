import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { jarLine,seenFromHood,surfaceAt } from "./surface.js";

const beds=[[448,382],[458,390]];
function paths(s){
  const line=jarLine(s.props[6].y,s.basins[0]);
  return {line,rays:seenFromHood(s,line)};
}
function pathLength(x,line,source,bed){
  const y=surfaceAt(line,x);
  return Math.hypot(x-source.x,y-source.y)+1.333*Math.hypot(x-bed[0],y-bed[1]);
}

test("the resumed leather eye sees the retained charge before time advances and flow stirs the same meniscus",async()=>{
  const g=await enter(39);
  g.move(0,358,256);g.move(1,338,362.6);g.move(2,512,253);g.wait(3);
  const resumed=await freshJourney(g.play.save()),room=resumed.rooms.active;
  const still=resumed.snapshot(375),basin=still.basins[0];
  assert.equal(resumed.rooms.active,room);
  assert.ok(Math.abs(basin.depth-(394-still.props[6].y))<.0001);
  assert.ok(basin.depth>36 && (!basin.height || basin.height.every(h=>h===0)));
  const flat=paths(still);
  for(const [i,r] of flat.rays.entries()){
    assert.ok(r && Math.abs(r.x-still.waterfolio.image[i].x)<.001);
    assert.ok(Math.abs(r.y-still.waterfolio.image[i].y)<.001);
  }
  for(let k=0;k<18;k++)resumed.tick(1/60);
  const running=resumed.snapshot(375),{line,rays}=paths(running),h=running.basins[0].height;
  assert.ok(h && Math.max(...h)-Math.min(...h)>.005,"actual inlet and waste must disturb the 17-cell surface");
  for(const [i,p] of rays.entries()){
    assert.ok(p && Math.abs(surfaceAt(line,p.x)-p.surfaceY)<.0001);
    const length=pathLength(p.x,line,running.props[2],beds[i]);
    for(const offset of [-1,.8])assert.ok(pathLength(p.x+offset,line,running.props[2],beds[i])>=length-1e-6);
    const eye=running.props[2];
    assert.ok(Math.abs((p.inkX-eye.x)*(p.surfaceY-eye.y)-(p.y-eye.y)*(p.x-eye.x))<.01);
  }
});

test("a high fill viewed from the far stop cannot send a ray through the right-hand wood of the jar",async()=>{
  const g=await enter(39);
  g.move(0,358,256);g.move(2,558,253);g.wait(8);
  const restored=await freshJourney(g.play.save()),s=restored.snapshot(375);
  assert.ok(s.waterfolio.image.every(p=>p.x>488));
  assert.deepEqual(paths(s).rays,[null,null]);
  assert.equal(s.waterfolio.wetWitness,false);
});
