import assert from "node:assert/strict";
import { enter,Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function part(g,k){
  const p=g.play.snapshot().props.find(o=>o.kind===k);
  assert.ok(p?.visible,"Expected to find the actual serving fitting "+k);return p.id;
}
export function dock(g,k,target){g.dock(part(g,k),part(g,target));}
export async function beforePour(kind){
  const g=await enter(16);
  if(kind)dock(g,kind,2802);
  g.dock(0,5);g.move(1,428,225);g.wait(3);
  assert.equal(g.play.wasm.hungry_read(10),0);
  return g;
}
export function twoMeasures(g){
  g.dock(2,8);g.wait(10);g.proof(4);
  assert.equal(g.play.wasm.hungry_read(11),32);
}
export async function returnShift(){
  const g=await enter(18);
  physicalWalk(g.play,16*960+715);
  return new Gestures(g.play,16);
}
export async function olderShift(kind){
  const service=await returnShift();
  if(kind)dock(service,kind,2802);
  service.dock(part(service,2803),9);dock(service,2803,2804);service.wait(1.1);
  return service;
}
