import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { describe,propName } from "../../../game/journey/machine.js";
import { sheets } from "./stock.js";

// Intersect the actual picking/painting contours at the two native pin positions.
function edges(p,y){
  const points=sheets[p.id].points,at=[];
  for(const [i,a] of points.entries()){
    const b=points[(i+1)%points.length];
    if((a[1]>y)===(b[1]>y))continue;
    at.push(p.x+a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
  }
  return [Math.min(...at),Math.max(...at)];
}
function gaps(left,right){
  return [-18,-13,-7,-2,2.5,6,11,16].map(y=>edges(right,y)[0]-edges(left,y)[1]);
}
async function crossed(){
  const g=await enter(17);
  g.dock(2,6);g.dock(0,7);
  g.move(3,653,350);g.move(4,679,327);
  return g;
}
test("the actual register closes every tooth only on the matching join; a wrong but lit arrangement can be recovered",async()=>{
  const g=await crossed(),w=g.play.wasm;
  assert.ok(gaps(g.item(2),g.item(0)).some(gap=>gap>6));
  assert.equal(g.item(5).interactive,false);
  const waiting=await freshJourney(g.play.save());
  assert.deepEqual(waiting.snapshot().props.slice(0,3).map(p=>p.x),[567,348,518]);
  g.move(2,413,308);g.move(0,280,306);
  g.dock(0,6);g.dock(1,7);
  assert.match(g.play.narrative,/coil/iu);
  g.dock(2,7);assert.equal(g.item(2).state,0);
  assert.match(g.play.narrative,/already a leaf/iu);
  g.move(1,348,300);g.dock(2,7);
  assert.ok(gaps(g.item(0),g.item(2)).every(gap=>Math.abs(gap)<.001));
  assert.equal(g.item(5).interactive,true);
  g.grip(2);
  for(let i=0;i<1400 && w.prop(2,4)!==1;i++)g.play.tick(1/60);
  assert.equal(g.item(2).state,1);assert.equal(w.meter(7),0);
  assert.equal(g.item(5).interactive,false,"lifting the leaf must remove the supported seam until its edge is secured again");
  g.play.key("Escape");g.wait(2);assert.equal(g.item(5).interactive,true);
  g.proof(5);assert.match(g.play.narrative,/second meal/iu);
});
test("a distant viewer can distinguish the three papers while the bodily and optical clues wait for their own conditions",async()=>{
  const g=await enter(17);
  const leaves=[0,1,2].map(id=>g.item(id));
  assert.deepEqual(leaves.map(p=>propName(p,17)),["Folded-corner serving paper","Punched serving paper","Stitched-corner serving paper"]);
  for(const leaf of leaves)assert.doesNotMatch(describe(leaf,17),/miller|ladle|meal|greasy palm/iu);
  g.tap(leaves[0].x+23,leaves[0].y+2);
  assert.equal(g.play.snapshot().action?.propId,0,"the exposed torn tongue must be operable beyond the old rectangle");
  assert.doesNotMatch(g.play.narrative,/three long teeth/iu);
  for(let i=0;i<1400 && g.play.wasm.prop(0,4)!==1;i++)g.play.tick(1/60);
  assert.match(g.play.narrative,/three long teeth/iu);
  g.play.key("Escape");g.settle(0);
  g.dock(2,7);g.move(4,679,327);
  assert.match(g.play.narrative,/two cuts close together, one apart/iu);
  assert.equal(g.item(5).interactive,false);
  g.move(4,679,249);g.dock(0,6);g.move(3,653,350);
  assert.match(g.play.narrative,/ladle.*greasy palm/iu);
  assert.equal(g.item(5).interactive,false);
  assert.equal(propName(leaves[0],18),"Serving paper");
});
