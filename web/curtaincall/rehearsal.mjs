import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function atCut(play,scene,x){physicalWalk(play,scene*960+x);return new Gestures(play,scene);}
export function id(g,k){const p=g.play.snapshot().props.find(o=>o.kind===k);assert.ok(p?.visible,"Missing fitting "+k);return p.id;}
export const slide=(g,k,x,y)=>g.move(id(g,k),x,y);
export const take=(g,k)=>g.inspect(id(g,k));
export const dock=(g,k,to)=>g.dock(id(g,k),id(g,to));
export function readBoth(play){
  const f=play.wasm.curtain_get,near=atCut(play,46,729);
  if(f(20)<.999)slide(near,2300,790,385);
  if(!(f(1)&1))take(near,2301);
  assert.ok(f(1)&1,"Mara must put the lamp to the near gunwale at the brake mark");
  const far=atCut(play,47,23);if(!(f(1)&2))take(far,2302);
  assert.equal(play.wasm.curtain_get(1),3,"The far side was dry at the identical instant");
  if(!f(2))dock(far,2303,2304);
  far.wait(1.2);return far;
}
export function wing(g){
  slide(g,2305,85,444);slide(g,2306,147,464);g.wait(2.8);
  assert.equal(g.play.wasm.curtain_get(23),1,"A shipped handle must clear the cheek");
}
export function bridge(g){
  dock(g,2307,2308);slide(g,2309,191,456);
  assert.equal(g.play.wasm.curtain_get(22),3,"Both ends must bear across the hatch");
}
export function finish(g,route){
  dock(g,2310,2311);g.wait(4);
  assert.equal(g.play.wasm.curtain_get(14),route,"Both crew must transfer the timber before passage opens");
}
export function passCurtainCall(play){
  if(!play.wasm.curtain_get || play.wasm.curtain_get(14))return;
  const g=readBoth(play);wing(g);finish(g,1);
}
