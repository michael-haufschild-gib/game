import assert from "node:assert/strict";
import { Gestures, physicalWalk } from "../play/gestures-fixture.mjs";

const room=59;
export const dock=room*960;
export function fixture(play) {return new Gestures(play,room);}
export function fitting(g,kind) {
  const p=g.play.snapshot().props.find(item=>item.kind===kind);
  assert.ok(p,"The working material "+kind+" is absent from "+g.scene);
  return p.id;
}
export function waitFor(g,condition,detail) {
  for(let i=0;i<2000&&!condition();i++)g.play.tick(1/60);
  assert.ok(condition(),detail+" "+JSON.stringify(g.play.breakwater.snapshot(59)));
}
export function clearFrame(g) {
  g.move(0,365,259);g.move(0,590,259);g.dock(1,5);
  g.move(2,633,292);g.move(3,701,324);g.wait(5);g.proof(4);
}
export function releaseFirst(g) {
  const p=g.play;
  physicalWalk(p,dock+650);
  waitFor(g,()=>Math.abs(p.guide.x-dock-676)<10,"Silvio did not get to the near turn");
  g.inspect(fitting(g,1309));
  waitFor(g,()=>Math.abs(p.guide.x-dock-773)<4,"The guide did not reach the rubbed mark");
}
export function releaseFar(g) {g.inspect(fitting(g,1309));}
export function layLid(g){g.dock(fitting(g,1302),fitting(g,1303));}
export function escortAcross(p) {
  if(!p.wasm.breakwater_step || p.breakwater.gate()===Infinity)return;
  const g=fixture(p);
  layLid(g);releaseFirst(g);releaseFar(g);
  waitFor(g,()=>p.wasm.breakwater_read(5)===1,"The loaded sledge never left the oak lid");
}
