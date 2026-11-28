import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, Gestures, by as beside, anyId as material } from "../../../game/testing/gestures-fixture.mjs";
import { ASH_GATE } from "./returns.js";
import { castOff, divide, head, help } from "./rehearsal.mjs";
import { walkToPrinter } from "./printers-walk.mjs";

function liftOldSill(g) {
  g.dock(0,6);g.dock(1,7);
  g.move(2,343,403);g.move(3,552,354);g.move(4,676,410);
  g.wait(8);g.proof(5);
}
function nearHold(g,kind) {
  g.grip(material(g,kind));
  for(let frame=0;frame<1500 && !g.play.input.action?.held;frame++)g.play.tick(1/60);
  assert.ok(g.play.input.action?.held);
}
test("the blocked lower sill sends Mara back to real waterworks and the blanket reaches the quay after a reload",async()=>{
  const g=await enter(46);
  let p=g.play;
  liftOldSill(g);
  assert.equal(p.trail.gate,ASH_GATE);
  p.atThreshold(47*960+90);g.wait(9);
  assert.match(p.narrative,/Nella.*nursery peg/);
  help(p,1);assert.match(p.narrative,/below the peg/);
  head(p);help(p,2);
  assert.match(p.narrative,/Orso bears down/);
  p=await freshJourney(p.save());
  assert.equal(p.wasm.ashwood_read(8),2);
  help(p,1);assert.match(p.narrative,/Nella holds it/);
  castOff(p);assert.equal(p.wasm.ashwood_read(9),0);
  divide(p,1);
  castOff(p);assert.match(p.narrative,/fallen off its idler/);
  divide(p,.76);
  const quay=beside(p,46,231);
  quay.inspect(material(quay,1105));
  assert.match(p.narrative,/Orso.*long blanket.*send him out/);
  castOff(p);
  assert.equal(p.wasm.ashwood_read(9),2);
  assert.ok(p.trail.gate>ASH_GATE);
  const saved=p.save();
  p=await freshJourney(saved);
  assert.equal(p.wasm.ashwood_read(10),saved.ashwood.volumes[10]);
  const waiting=beside(p,44,214);
  waiting.inspect(material(waiting,1102));
  assert.match(p.narrative,/Nella ties her sleeve/);
  assert.equal(p.wasm.ashwood_read(10),1);
  const window=walkToPrinter(p);
  window.inspect(material(window,1106));
  assert.match(p.narrative,/Orso unroll his blanket.*turns the long side/);
});

test("the water keeps flowing between spans while Escape returns a lifted control and a loose cast-off loop",async()=>{
  const g=await enter(46),p=g.play;
  head(p);help(p,1);help(p,2);divide(p,.24);
  const board=beside(p,46,215);
  assert.equal(p.wasm.ashwood_read(11),1);
  nearHold(board,1104);
  p.key("Escape");board.wait(1);
  assert.equal(p.wasm.ashwood_read(9),0);
  const tongue=beside(p,43,702);
  const before=p.wasm.ashwood_read(1);
  nearHold(tongue,1101);
  p.key("ArrowRight");
  tongue.wait(.24);p.key("Escape");tongue.wait(1);
  assert.equal(p.wasm.ashwood_read(1),before);
  castOff(p);assert.equal(p.wasm.ashwood_read(9),1);
  const finish=await enter(49);
  const old=finish.play.save();
  delete old.ashwood;
  const legacy=await freshJourney(old);
  assert.equal(legacy.scene,49);
  assert.equal(legacy.wasm.ashwood_read(9),0);
  assert.equal(legacy.ashwood.gate(),Infinity);
  const window=new Gestures(legacy,49);
  window.inspect(material(window,1106));
  assert.match(legacy.narrative,/gooseneck.*empty/);
});
