import assert from "node:assert/strict";
import test from "node:test";
import { bearing,wick } from "../../circles/05-wrath/witness-lantern/fit.js";
import { setLantern } from "../../circles/05-wrath/witness-lantern/rehearsal.mjs";
import { freshJourney,Gestures } from "../../game/testing/gestures-fixture.mjs";
import { lightsInView } from "../../lighting/incident.js";
import { beamAt } from "../../lighting/projection.js";

function passed(room,pan=0){
  const practicals=[[...wick,275,1.21,.79,0,3,2,0,0,"ferry-sights"]];
  const lamps=lightsInView({...room,practicals,locations:[{...room,practicals}]},room.origin+pan);
  const source=lamps.find(s=>s.shape?.ferry);
  return (x,y)=>beamAt(x-pan,y,source.lamp,source.shape);
}
function ray(through,slope,x){
  return through(x,wick[1]+(x-wick[0])*slope);
}
test("front, intervening and downstream surfaces receive only the rays surviving each moving brass sight",async()=>{
  const {reading,listing,arrival}=await setLantern();
  const g=new Gestures(await freshJourney(reading.save),34);
  g.move(0,371,380);g.wait(3.7);
  const level=passed(reading.sample),near=passed(listing.sample),farRoom=g.play.snapshot(),far=passed(farRoom);
  const shaft=-.051;
  assert.deepEqual([level,near,far].map(pass=>[475,556,671].map(x=>ray(pass,shaft,x))),
    [[1,1,1],[1,0,0],[1,1,0]],"the aft shutter cannot shadow a hand in front of that shutter");
  const reopened=passed((await freshJourney(g.play.save())).snapshot(),137);
  assert.deepEqual([475,556,671].map(x=>ray(reopened,shaft,x)),[1,1,0],
    "the sight must stay attached to the boat under a camera pan and reopen");
  const optic=bearing(reading.sample),behind=675,edge=optic.windows[1].crown;
  const edgeSlope=(edge[3]-wick[1])/(edge[2]-wick[0]);
  const boundary=wick[1]+(behind-wick[0])*edgeSlope;
  const penumbra=Array.from({length:97},(_,i)=>level(behind,boundary-3+i/16));
  assert.ok(penumbra.some(f=>f>0 && f<1),"part of the wick should still be visible at the brass lip");
  const show=(arrival.sample.shadowX-wick[1])/(632-wick[0]);
  assert.equal(ray(passed(arrival.sample),show,675),1,"the high show rays clear the finite wood");
  assert.equal(level(581,291)+near(377,367),0,"the projecting hood cannot fill either back wall with diffuse spill");
});
