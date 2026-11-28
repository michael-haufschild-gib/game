import assert from "node:assert/strict";
import test from "node:test";
import { enter } from "./gestures-fixture.mjs";

function loadOnPan(room, id, target) {
  const pan = room.item(target);
  room.move(id, pan.x, pan.y + 30);
}

test("emptying the bent scale establishes a tare; a loaded scale and a tilted vessel expose two distinct receipts", async () => {
  const weigh = await enter(21);
  weigh.move(0, 326, 337);
  weigh.move(1, 620, 337);
  weigh.move(2, 481.4, 285);
  weigh.move(3, 290, 400);
  weigh.wait(2);
  assert.equal(weigh.play.wasm.meter(8),1,"Both empty arms must settle on their datum");
  loadOnPan(weigh, 3, 0);
  weigh.wait(1);
  assert.equal(weigh.item(5).interactive, false);
  loadOnPan(weigh, 4, 1);
  weigh.wait(2);
  weigh.proof(5);
  const cast = await enter(22);
  cast.move(0, 438, 367);
  cast.move(1, 575, 367);
  cast.wait(2);
  assert.ok(cast.item(1).y > cast.item(0).y + 20);
  cast.move(2, 571, 381);
  cast.wait(3);
  cast.proof(3);
});

test("the cabinet needs a supported pivot and the lift cannot show its ticketed sightline with the two ropes reversed", async () => {
  const lever = await enter(23);
  const bearer=()=>lever.play.snapshot().drama.players.find(p=>p.role==="carter");
  const under=bearer(),load=lever.play.wasm.meter(9);
  assert.ok(load>.5 && Math.abs(under.x-lever.item(3).x)<45);
  assert.ok(Math.abs(under.feetY+under.scale*(under.body.dip-49)-lever.item(3).y-27.5)<.2);
  lever.move(0,652,405);
  assert.equal(lever.play.wasm.meter(9),0);
  lever.move(1,616,397);
  lever.wait(2);
  assert.equal(lever.item(4).interactive,false);
  lever.move(2,301,405);
  lever.wait(2);
  lever.proof(4);
  const drum = await enter(24);
  drum.move(2,522,390);
  drum.move(3,376,371);
  assert.equal(drum.item(5).interactive,false);
  drum.move(0,467,332);
  drum.move(1,506,354);
  drum.proof(5);
});

test("the routed coin and the lamp on Mara’s genuine iron disclose where the reservation went", async () => {
  const coin = await enter(25);
  coin.move(1,477,319);
  coin.move(2,531,367);
  coin.inspect(3);
  coin.wait(3);
  assert.equal(coin.item(4).interactive,false);
  coin.move(0,525,394);
  coin.proof(4);
  const marks = await enter(26);
  marks.move(0,376,355);
  marks.move(1,504,310);
  marks.move(2,313,403);
  marks.wait(1);
  assert.equal(marks.item(4).interactive,false);
  marks.move(0,555,355);
  marks.wait(1);
  marks.move(4,646,345);
  marks.proof(6);
});

test("the laden trolley, chock and both bridge leaves support an actual paper transfer to the punched counterpart", async () => {
  const bridge = await enter(27);
  bridge.move(0,293,370);
  bridge.wait(2);
  bridge.move(1,584,383);
  bridge.move(2,566,397);
  bridge.move(3,684,365);
  bridge.move(4,618,386);
  bridge.move(5,716,350);
  assert.equal(bridge.item(6).interactive,false);
  bridge.move(4,618,357);
  bridge.move(1,728,385);
  bridge.move(5,716,350);
  bridge.proof(6);
  assert.match(bridge.play.snapshot().narrative,/relief account/u);
});
