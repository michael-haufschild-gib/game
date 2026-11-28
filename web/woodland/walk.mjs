import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function at(j,scene,x) {
  physicalWalk(j,scene*960+x);return new Gestures(j,scene);
}
export function kind(g,k) {
  const prop=g.play.snapshot().props.find(p=>p.kind===k);
  assert.ok(prop,"missing woodland prop "+k);return prop.id;
}
export function wake(g){
  const play=g.play;
  g.dock(kind(g,1500),kind(g,1502));
  g.tap(229,432);
  for(let i=0;i<1000&&!play.wasm.woodland_read(1);i++)play.tick(1/60);
  assert.equal(play.wasm.woodland_read(1),2,"Only the splash on the eastern shore should set the snare");
}
export function see(g) {
  const w=g.play.wasm;
  g.wait(.15);
  g.move(kind(g,1503),w.woodland_read(9),386);
  g.inspect(kind(g,1504));assert.equal(w.woodland_read(3),1);
}
export function hear(j,which=0){
  const {drama,origin}=j.snapshot(),m=drama.marks[which];
  assert.ok(m,"The original resident must offer the exchange.");
  j.down(origin+m.x,m.y,9);j.up(origin+m.x,m.y);
  for(let f=0;f<1400&&j.drama.exchange;f++)j.tick(1/60);
  assert.equal(j.drama.exchange,null);
}
export function boards(g){
  g.dock(1,8);g.move(2,518,405);g.wait(3);
  g.move(0,398,377);g.wait(5);g.dock(3,9);g.move(2,518,343);
  g.wait(2);g.dock(5,10);g.dock(4,11);g.proof(6);
}
export function setDown(g,road){
  g.move(kind(g,1505),road===1?828:888,404);g.wait(2);g.inspect(kind(g,1506));
  assert.equal(g.play.wasm.woodland_read(5),road);
}
