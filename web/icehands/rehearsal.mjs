import assert from "node:assert/strict";
import { enter,Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export const seam=59*960;
export async function westDoor(start=59){
  const g=await enter(start),j=g.play;physicalWalk(j,seam-151);
  return new Gestures(j,58);
}
export function fitting(g,kind){
  const p=g.play.snapshot().props.find(piece=>piece.kind===kind&&piece.visible);
  assert.ok(p,"missing sleeve fitting "+kind);return p;
}
export function enterBelow(g){g.inspect(fitting(g,4100).id);}
export function trim(g,q){const p=fitting(g,4102);g.move(p.id,960-96+35*q,p.y);}
export function drawPin(g){const p=fitting(g,4103);g.move(p.id,925,p.y);}
export function giveThread(j){
  physicalWalk(j,seam+88);
  const g=new Gestures(j,59),p=fitting(g,4104),f=j.wasm.icehands_read;
  g.move(p.id,f(24),f(25));
}
