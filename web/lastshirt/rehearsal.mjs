import assert from "node:assert/strict";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { raiseRentWheel } from "../reliefseat/fixture.mjs";
import { press,seeBoth,supportSeat } from "../reliefseat/rehearsal.mjs";
import { by,take,dock } from "../paytube/rehearsal.mjs";
// Reopen the historical archive location with precisely the actual earned
// seat record. No LastShirt evidence or travel in the archive is fabricated.
export async function findWashing(route){
  const crossing=await raiseRentWheel(),bench=seeBoth(crossing);
  supportSeat(bench,route);press(bench,2112);bench.wait(8);
  assert.ok(crossing.wasm.seat_get(33));
  const old=(await enter(57)).play.save();
  const place=37*960+758;
  return freshJourney({...old,actorWorldX:place,cameraX:place+55,
    feetY:423,reliefseat:crossing.save().reliefseat});
}
export function shareCuff(play){
  const g=by(play,37,786);g.wait(1.3);take(g,3500);
  assert.equal(play.wasm.shirt_read(0),1,"Mara must have the one loose cuff");
}
export function reachSink(play){
  const g=by(play,39,163);g.wait(1.5);
  assert.equal(play.wasm.shirt_read(1),1,"Both women must get their own shoes onto the sink landing");
  return g;
}
export function dress(play,ending){
  const g=by(play,39,92);dock(g,3501,3501+ending);g.wait(2);
  assert.equal(play.wasm.shirt_read(2),ending,"The collar must meet the indicated shoulder or bow");
}
