import assert from "node:assert/strict";
import { enter,Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
import { releasePetitioners } from "../hearing/rehearsal.mjs";
import { base } from "./geometry.js";
export function fixture(g,k){
  const p=g.play.snapshot().props.find(p=>p.kind===k);
  assert.ok(p,"the actual petition rig must include fitting "+k);return p.id;
}
export function waitFor(j,action,why){
  for(let i=0;i<1800&&!action();i++)j.tick(1/60);
  assert.ok(action(),why);
}
export async function highDesk(){
  const j=releasePetitioners(await enter(30));
  physicalWalk(j,base+776);return new Gestures(j,30);
}
export function ask(g,k,role){
  g.inspect(fixture(g,k));
  const j=g.play,field=()=>j.acoustics.snapshot(g.scene);
  waitFor(j,()=>field()?.role===role,"the actual voice did not answer: "+role);
  return field();
}
export function blindWest(g){
  g.move(fixture(g,2200),707,378);
  waitFor(g.play,()=>g.play.wasm.hearing_read(12)>.94,"canvas did not cross the upper window");
}
export function blindEast(j){
  physicalWalk(j,base+1007);
  const g=new Gestures(j,31);
  g.move(fixture(g,2201),55.6,404);
  waitFor(j,()=>j.wasm.hearing_read(13)>.94,"canvas did not cross the lower window");
  return g;
}
