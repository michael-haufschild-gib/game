import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { heresyDistance } from "../apparatus/hit-shapes.js";
import { chapelMarks,chapelOptic } from "./geometry.js";
import { costumePoint,recital } from "./recital.js";

test("the cross-door clears its actual painted throat and the low toggle lifts the louver above the outlet",async()=>{
  const g=await enter(36);
  const gap=(id,x,y)=>{const p=g.play.snapshot().props;return heresyDistance(p[id],p,x,y);};
  assert.ok(gap(2,697,340)>12,"the open door cannot be grabbed in empty air on its west side");
  g.move(2,687,365);
  assert.equal(gap(2,697,340),0,"closing the hinged panel puts the same point on wood");
  const low=g.item(0);
  assert.equal(gap(0,595,217),0,"the shutter covers the extractor while it is lowered");
  g.move(0,603,217);
  assert.ok(g.item(0).y<low.y-45);
  assert.ok(gap(0,584,217)>16,"the original opening has cleared when Mara hauls the crosshead");
  const j=await freshJourney(g.play.save()),p=j.snapshot().props;
  assert.equal(heresyDistance(p[2],p,697,340),0);
  assert.ok(heresyDistance(p[0],p,584,217)>16);
});

test("the fitted folio and pinned ivory share the clear ray; the woman's finger suspends at the grant and holds its own page on return",async()=>{
  const g=await enter(36);
  const folded=stage=>recital({...stage,time:4.23,wardrobe:{rolled:true}});
  const first=g.play.snapshot(),loose=chapelMarks(first);
  assert.ok(loose.cardPin[1]-loose.receiver[1]>90);
  const point=(s,time)=>costumePoint(.59,.74,recital({...s,time,reducedMotion:false}));
  assert.ok(Math.abs(point(first,.1)[0]-point(first,3.4)[0])>5,"her finger follows the spoken syllables");
  g.dock(4,6);g.move(3,373,316);g.move(2,687,365);g.move(0,603,217);g.move(1,414,372);g.wait(4);
  const shown=g.play.snapshot(),m=chapelMarks(shown),a=chapelOptic(shown);
  for(const [x,y] of [m.burn,m.receiver])assert.ok(Math.abs(y-(a.y+(x-a.x)*Math.tan(a.angle)))<2);
  assert.deepEqual(m.lip,[a.lipX,a.lipY]);assert.equal(shown.props[5].interactive,true);
  assert.deepEqual(point(shown,.1),point(shown,3.4),"the moving finger stops at the visible omission");
  g.proof(5);
  const j=await freshJourney(g.play.save()),r=j.snapshot();
  assert.ok(recital(r).turn<.25,"Mara's inspection leaves the reciter's page still open");
  assert.ok(folded(r).turn>.9,"the later confession folds it back into her binding");
  assert.deepEqual(recital({...first,reducedMotion:true,time:.5}),recital({...first,reducedMotion:true,time:3}));
});
