import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, Gestures, physicalWalk, anyId as fitting } from "../../../game/testing/gestures-fixture.mjs";
import { NET_GATE } from "./bay.js";
import { clearFrame, dock, fixture, layLid, releaseFar, releaseFirst, waitFor } from "./rehearsal.mjs";

async function start() {
  const g=await enter(59),events=[];
  g.play.notify=e=>{events.push(e);};
  return {g,p:g.play,events};
}
async function recovering(p) {
  const q=await freshJourney(p.save()),g=fixture(q);
  assert.ok(q.wasm.breakwater_read(9)>465);
  g.inspect(fitting(g,1310));
  assert.equal(q.wasm.breakwater_read(4),1);
  g.inspect(fitting(g,1311));
  waitFor(g,()=>q.wasm.breakwater_read(8)<678&&q.guide.x<dock+680,"The near purchase failed to lift its stock");
  layLid(g);
  assert.equal(q.wasm.breakwater_read(1),1);
  releaseFirst(g);releaseFar(g);
  waitFor(g,()=>q.wasm.breakwater_read(5)===1,"The restored sledge never left the board");
  return q;
}
test("Silvio’s two turns can drop the prompt stock into the lower canvas; each hand can find its way back",async()=>{
  const {g,p,events}=await start(),nearGate=p.trail.gate;
  g.tap(890,345);
  assert.ok(p.requestedCrossing&&p.trail.target<=nearGate,"The closed gate must answer a tap on farther machinery");
  p.interruptWalk();
  const far=fitting(g,1307);
  for(let i=0;i<40&&p.input.focus!==far;i++)p.key("Tab");
  assert.equal(p.input.focus,far);p.key("Enter");
  assert.ok(p.requestedCrossing&&!p.input.action,"A keyboard hand must also meet the frame-side gate");
  clearFrame(g);
  assert.equal(p.trail.gate,NET_GATE);
  physicalWalk(p,dock+814);g.wait(.6);
  assert.ok(p.wasm.breakwater_read(13)>8&&p.trail.feet>431);
  physicalWalk(p,dock+652);
  releaseFirst(g);releaseFar(g);
  waitFor(g,()=>p.wasm.breakwater_read(6)===1,"The glass never reached the lower canvas");
  assert.ok(events.find(e=>e.type==="breakwater"&&e.voice==="flex"));
  const accident=events.filter(e=>e.type==="breakwater"&&e.voice!=="flex");
  assert.deepEqual(accident.map(e=>e.voice),["failure","glass"]);
  assert.ok(accident.every(e=>e.worldX>dock+758&&e.worldX<dock+870&&e.strength>0));
  physicalWalk(p,dock+812);g.wait(.6);
  assert.ok(p.trail.feet>466&&p.wasm.guide_get(1)>466);
  const q=await recovering(p);
  physicalWalk(q,60*960+169);
  const next=new Gestures(q,60);
  next.inspect(fitting(next,1314));assert.match(q.narrative,/both pieces/);
  physicalWalk(q,57*960+747);
  const glass=new Gestures(q,57);glass.inspect(fitting(glass,1301));
  assert.match(q.narrative,/raises her wrist.*no longer meet/);
});
test("a real shoulder sling and far ratchet carry the loaded prompt box intact; an early save preserves partial work",async()=>{
  const {g,p}=await start();
  clearFrame(g);
  layLid(g);g.move(fitting(g,1302),654,398);assert.equal(p.wasm.breakwater_read(1),0);
  g.dock(fitting(g,1304),fitting(g,1305));
  assert.equal(p.wasm.breakwater_read(2),1);
  let q=await freshJourney(p.save());const g2=fixture(q);
  g2.dock(fitting(g2,1306),fitting(g2,1307));
  g2.move(fitting(g2,1308),915,382);
  releaseFirst(g2);releaseFar(g2);
  waitFor(g2,()=>q.wasm.breakwater_read(5)===2,"The overhead purchase failed to carry the weight");
  assert.equal(q.wasm.breakwater_read(7),0);
  q=await freshJourney(q.save());
  assert.equal(q.wasm.breakwater_read(1),0);
  assert.equal(q.breakwater.gate(),Infinity);
  physicalWalk(q,57*960+747);
  const spoon=new Gestures(q,57);spoon.inspect(fitting(spoon,1301));
  assert.match(q.narrative,/nose on her wrist/);
});
test("an older passage keeps its crossing and an extinguished kitchen reflects an empty dock",async()=>{
  const old=await enter(62),q=await freshJourney(old.play.save());
  assert.equal(q.breakwater.gate(),Infinity);
  assert.equal(q.wasm.breakwater_read(5),0);
  const g=new Gestures(q,62);g.inspect(fitting(g,1312));
  assert.match(q.narrative,/lid is back.*back of his ear/);
  physicalWalk(q,57*960+747);
  const spoon=new Gestures(q,57);spoon.inspect(fitting(spoon,1301));
  assert.match(q.narrative,/Only the empty dock/);
});
