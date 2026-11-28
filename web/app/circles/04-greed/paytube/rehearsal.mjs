import assert from "node:assert/strict";
import { by,dock,take } from "../../../game/testing/gestures-fixture.mjs";
export function rake(g,socket){
  dock(g,2703,socket);dock(g,2700,2704);g.wait(6.7);
}
export function witness(pay){
  const source=by(pay,25,700);
  dock(source,2700,2702);
  const receiving=by(pay,26,72);receiving.wait(1.1);
  assert.equal(pay.wasm.paytube_get(22),2,"One private penny must reach Leda’s drawer.");
  rake(receiving,2705);rake(receiving,2706);
  take(receiving,2708);
  assert.equal(pay.wasm.paytube_get(3),1,"Both isolated impacts must be recognised at Sera’s empty saucer.");
  return receiving;
}
export function repayWick(play){
  if(!play.wasm.paytube_step||play.wasm.paytube_get(4))return;
  const g=witness(play);dock(g,2700,2708);g.wait(.3);
  assert.equal(play.wasm.paytube_get(4),1,"The carter’s wage and relief guarantee cannot pay Sera’s wick.");
}
