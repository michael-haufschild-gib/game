import assert from "node:assert/strict";
import { Gestures, physicalWalk } from "../play/gestures-fixture.mjs";

export function beside(play,scene,x=245) {
  physicalWalk(play,scene*960+x);
  return new Gestures(play,scene);
}
export function material(g,kind) {
  const p=g.play.snapshot().props.find(prop=>prop.kind===kind);
  assert.ok(p,"unseen return fitting "+kind+" in "+g.scene);
  return p.id;
}
export function head(play,y=349) {
  const g=beside(play,42,92);
  g.move(material(g,1100),93,y);
}
export function divide(play,share) {
  const g=beside(play,43,690);
  g.move(material(g,1101),665+82*share,376);
}
export function help(play,who) {
  const scene=who===1?44:45;
  const g=beside(play,scene,who===1?219:750);
  g.inspect(material(g,1101+who));
}
export function castOff(play) {
  const g=beside(play,46,215);
  g.dock(material(g,1104),material(g,1107));
}
export function workTheCut(play,scene) {
  if(!play.wasm.ashwood_step)return;
  if(scene===42)head(play);
  if(scene===44)help(play,1);
  if(scene===45)help(play,2);
}
export function leaveTheCut(play) {
  if(!play.wasm.ashwood_step)return;
  divide(play,.24);castOff(play);
  assert.equal(play.wasm.ashwood_read(9),1);
}
