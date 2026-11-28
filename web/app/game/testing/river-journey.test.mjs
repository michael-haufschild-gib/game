import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "./gestures-fixture.mjs";

test("crossing the mooring and separating the mill races carry Mara to the actual far bollard and ladder", async () => {
  const ferry = await enter(28);
  ferry.wait(5);
  assert.equal(ferry.item(6).interactive,false);
  ferry.dock(0,5);
  ferry.move(1,ferry.item(1).x,ferry.item(3).y+6);
  ferry.inspect(2);
  ferry.wait(7);
  ferry.proof(6);
  const mills=await enter(29);
  mills.move(0,435.5,366);
  mills.wait(6);
  assert.equal(mills.item(4).interactive,false);
  mills.dock(1,6);
  mills.wait(6);
  mills.proof(4);
});

test("the mask ropes separate the ferry while the braced hollow pile delivers the deposition on the jetty", async () => {
  const faces=await enter(30);
  faces.move(0,598,378);
  faces.dock(1,8);
  faces.move(2,375,397);
  faces.move(3,662,397);
  faces.wait(2);
  faces.proof(9);
  const jetty=await enter(31);
  jetty.move(0,340,402);
  jetty.dock(1,6);
  jetty.wait(3);
  jetty.inspect(3);
  assert.equal(jetty.play.snapshot().complete,false);
  jetty.dock(2,7);
  jetty.proof(3);
  assert.deepEqual(jetty.play.save().deposition,[1,-1,-1]);
});

test("balanced lock floats let the witness ferry pass and broadside support brings nine knots out of the mud", async () => {
  const lock=await enter(32);
  lock.move(0,367.5,371);
  lock.move(1,491,350);
  lock.wait(5);
  lock.dock(7,3);
  assert.ok(Math.abs(lock.play.save().deposition[1]-368.7)<1);
  lock.move(2,582,349);
  lock.wait(2);
  assert.equal(lock.item(6).interactive,false);
  lock.move(0,415,371);
  lock.wait(4);
  lock.proof(6);
  const knots=await enter(33);
  knots.dock(0,5);
  knots.dock(1,3);
  knots.move(2,541,272);
  knots.wait(3);
  assert.equal(knots.item(6).interactive,false);
  knots.move(2,707,380);
  knots.wait(4);
  knots.dock(8,9);
  assert.ok(Math.abs(knots.play.save().deposition[2]-368.7)<1);
  knots.proof(6);
});

test("only a level towel under the grazing lantern gives Ada back her own deposition", async () => {
  const witness=await enter(34);
  witness.dock(3,5);
  witness.move(0,406.5,380);
  witness.move(1,472,369.5);
  witness.wait(4);
  assert.equal(witness.item(4).interactive,false);
  witness.move(2,378,371);
  assert.equal(witness.item(4).interactive,false,"The towel also needs the printed rubbing.");
  witness.dock(8,9);
  witness.proof(4);
  assert.equal(witness.play.save().deposition[0],3,"Ada must keep the one sheet.");
  assert.match(witness.play.snapshot().narrative,/still holding his sleeve/u);
});
