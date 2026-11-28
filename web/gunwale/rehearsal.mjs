import assert from "node:assert/strict";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { by,take,dock } from "../paytube/rehearsal.mjs";
export async function atLock(){
  const lock=await enter(32);
  const p=lock.play;
  by(p,32,720);take(lock,3800);lock.wait(.2);
  assert.equal(p.wasm.gunwale_read(0),0);assert.equal(p.wasm.gunwale_read(15),1);
  lock.move(0,367.5,371);lock.move(1,491,350);lock.wait(5);
  lock.move(2,582,349);lock.move(0,415,371);lock.wait(5);lock.proof(6);
  return p;
}
export function offer(p){
  let g=by(p,32,731);take(g,3800);g.wait(1.9);
  assert.equal(p.wasm.gunwale_read(0),1);
  g=by(p,33,47);take(g,3802);g.wait(.55);
  assert.equal(p.wasm.gunwale_read(1),1);
  return p.save();
}
export async function choose(save,which){
  const p=await freshJourney(save),g=by(p,33,which===1?45:134);g.wait(.36);
  const k=which===1?3803:3805,target=which===1?3804:3806;
  dock(g,k,target);assert.equal(p.wasm.gunwale_read(2),which);
  return p;
}
