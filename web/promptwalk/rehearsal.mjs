import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function fitting(g,kind){
  const p=g.play.snapshot().props.find(item=>item.kind===kind&&item.visible);
  assert.ok(p,"Missing working part "+kind+" in the recording gallery");
  return p.id;
}
export function rig(play,scene,x){
  physicalWalk(play,scene*960+x);
  return new Gestures(play,scene);
}
export function slide(g,kind,x,y){g.move(fitting(g,kind),x,y);}
export async function raiseSail(g){
  g.move(0,403,322);g.move(1,335,394);g.inspect(2);g.wait(6);g.proof(3);
  return g.play;
}
export function clearElbow(j){
  const g=rig(j,9,254);
  g.dock(0,4);g.move(1,632,351);g.dock(2,3);g.wait(1);g.proof(3);
}
export function balconyTake(play,side=1){
  const g=rig(play,8,842);
  if(play.wasm.promptwalk_read(11))return;
  if(Math.abs(g.item(fitting(g,1900)).x-829)>1.5)slide(g,1900,829,347);
  if(play.wasm.promptwalk_read(1)>.02)slide(g,1901,861,332);
  slide(g,1901,922,332);
  assert.equal(play.wasm.promptwalk_read(3),3);
  const receiver=g.item(fitting(g,side===1?1903:1904));
  slide(g,1902,receiver.x,receiver.y);
  assert.equal(play.wasm.promptwalk_read(11),side);
}
export function lowerTake(play){
  const g=rig(play,9,846);
  if(play.wasm.promptwalk_read(12))return;
  if(Math.abs(g.item(fitting(g,1905)).x-855)>1.5)slide(g,1905,855,443);
  if(play.wasm.promptwalk_read(6)>.02)slide(g,1906,834,405);
  slide(g,1906,922,405);
  assert.equal(play.wasm.promptwalk_read(12),1);
}
export function workRecordingWalk(play,scene){
  if(scene===8)balconyTake(play);
  if(scene===9)lowerTake(play);
}
