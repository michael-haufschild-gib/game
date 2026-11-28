import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function walk(play,site,x){
  physicalWalk(play,site*960+x);return new Gestures(play,site);
}
export function fitting(g,k){
  const p=g.play.snapshot().props.find(o=>o.kind===k);
  assert.ok(p?.visible,"Missing drying gallery fitting "+k);return p.id;
}
export const join=(g,k,n)=>g.dock(fitting(g,k),fitting(g,n));
export const move=(g,k,x,y)=>g.move(fitting(g,k),x,y);
export const take=(g,k)=>g.inspect(fitting(g,k));
export function bothMarks(j,first=2401) {
  const g=walk(j,52,856);
  for(const target of [first,4803-first]){
    const bit=target-2400;
    if(j.wasm.court_get(0)&bit)continue;
    join(g,2400,target);
    for(let n=0;n<320 && !(j.wasm.court_get(0)&bit);n++)j.tick(1/60);
    assert.ok(j.wasm.court_get(0)&bit,"The rule and both actual wrists must meet for "+target);
  }
  return walk(j,53,168);
}
export function wet(g) {
  join(g,2403,2404);join(g,2403,2405);
  for(let i=0;i<650 && g.play.wasm.court_get(22)<.7;i++)g.play.tick(1/60);
}
export function pulled(g){
  wet(g);move(g,2406,195,376.72);move(g,2407,279,367);
  assert.equal(g.play.wasm.court_get(5),3,"The damp counterproof must distinguish Leone's thumb from the two corners");
}
export function send(g,destination){
  if(g.play.wasm.court_get(9)!==destination)join(g,2408,destination===1?2409:2410);
  take(g,2411);assert.equal(g.play.wasm.court_get(6),destination);
}
export function passBackCourt(j){
  if(j.backcourt.gate()===Infinity)return;
  const g=bothMarks(j);
  if(j.wasm.court_get(5)!==3)pulled(g);
  send(g,1);
}
