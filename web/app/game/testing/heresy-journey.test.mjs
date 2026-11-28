import assert from "node:assert/strict";
import test from "node:test";
import { reconstructSignal } from "../../scenery/practicals/prompt/rehearsal.mjs";
import { enter,freshJourney } from "./gestures-fixture.mjs";

test("a braced tomb and the cleared chapel let Mara distinguish raking light from moving smoke", async () => {
  const lid = await enter(35);
  lid.dock(2,6);
  lid.move(0,321,255);
  lid.move(1,290,313);
  lid.move(3,695,369);
  lid.wait(2);
  lid.dock(4,7);
  lid.move(3,695,309);
  lid.wait(2);
  lid.move(0,286,255);
  assert.equal(lid.item(5).interactive,false);
  lid.move(0,321,255);
  lid.proof(5);
  const smoke=await enter(36);
  smoke.dock(4,6);
  smoke.move(3,373,316);
  smoke.move(2,687,365);
  smoke.move(0,603,217);
  smoke.move(1,414,372);
  smoke.wait(4);
  smoke.proof(5);
});

test("two real reflection angles and the unpainted clerk leave distinct readable evidence", async () => {
  const mirrors=await enter(37);
  mirrors.dock(2,5);
  const into=Math.atan2(-94,122);
  const out=Math.atan2(63,129);
  const second=(into+out)/2;
  mirrors.move(1,540+34*Math.cos(second),262+34*Math.sin(second));
  mirrors.move(0,418+34*Math.cos(into/2),356+34*Math.sin(into/2));
  assert.equal(mirrors.item(4).interactive,false);
  mirrors.move(3,669+42*Math.sin(out),325-42*Math.cos(out));
  mirrors.proof(4);
  const desk=await enter(38);
  desk.move(1,503,365);
  desk.move(0,339,365);
  assert.equal(desk.item(3).interactive,false);
  desk.move(2,531,395);
  desk.proof(3);
  desk.dock(10,11);
  assert.ok(desk.play.wasm.sight_fan(0)>0.70);
});

test("the drained platen registers two sheets and the prompter’s opposite writing hand becomes visible under the glass", async () => {
  const water=await enter(39);
  water.move(0,358,256);
  water.move(1,338,362.6);
  water.move(2,512,253);
  water.wait(5);
  water.inspect(10);
  water.move(0,300,256);
  water.move(1,338,336);
  water.wait(3);
  water.dock(3,8);
  water.dock(4,9);
  water.proof(5);
  const hand=await enter(40);
  hand.dock(1,4);
  hand.move(0,473+43*Math.sin(.63),336-43*Math.cos(.63));
  assert.equal(hand.item(3).interactive,false);
  hand.move(2,567,391);
  hand.proof(3);
  hand.dock(8,9);
  assert.ok(hand.play.wasm.sight_fan(1)>1);
});

test("the signal model requires enough stored travel to witness both the cleared line and the belated inspector, and a reload keeps both", async () => {
  const bell=await enter(41);
  reconstructSignal(bell);
  const live=bell.play,before=live.snapshot(),roles=s=>s.drama.marks.map(m=>m.role);
  assert.equal(live.wasm.sight_fan(2),1,"the stored travel witnesses the whole cleared line");
  assert.ok(roles(before).includes("clerk"),"the belated inspector waits at his reach");
  const reopened=await freshJourney(live.save()),room=reopened.snapshot();
  assert.ok(room.complete,"the reconstructed signal keeps the crossing open after a reload");
  assert.equal(reopened.wasm.sight_fan(2),live.wasm.sight_fan(2),"the reopened room shows the same cleared line");
  assert.deepEqual(roles(room),roles(before),"the reload keeps everyone waiting at the same reach");
});
