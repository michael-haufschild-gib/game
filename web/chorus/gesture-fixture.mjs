import assert from "node:assert/strict";
import { Gestures } from "../play/gestures-fixture.mjs";

export function fitting(g,kind){
  const p=g.play.snapshot().props.find(p=>p.kind===kind&&p.visible);
  assert.ok(p,"Missing speaking-tube fitting "+kind+" at "+g.scene);
  return p;
}
export function wire(g,part,socket){g.dock(fitting(g,part).id,fitting(g,socket).id);}
export function playKey(g,key){
  g.inspect(fitting(g,key).id);
  g.wait(1.3);
  return g.play.snapshot().drama.chorus.rakes;
}
function firstLoft(g){
  const before=playKey(g,1000);
  assert.equal(before[1].strokes.length,2);
  wire(g,1003,1005);
  const silent=playKey(g,1000);
  assert.equal(silent[1].strokes.length,1);
  assert.match(g.play.narrative,/wood answering itself/u);
}
function throat(g){
  wire(g,1006,1007);
  const wrong=playKey(g,1009);
  assert.equal(wrong[0].strokes.length,0);
  wire(g,1006,1008);
  wire(g,1003,1005);
  const blue=playKey(g,1010);
  assert.ok(blue[0].strokes[0][0]<blue[1].strokes[0][0]);
  const high=playKey(g,1009);
  assert.ok(high[0].strokes[0][0]>high[1].strokes[0][0]);
}
function tuning(g){
  const slider=fitting(g,1011);
  g.move(slider.id,187,slider.y);
  playKey(g,1010);
  assert.match(g.play.narrative,/Toma sings/u);
  g.move(slider.id,110,slider.y);
  playKey(g,1009);
  assert.match(g.play.narrative,/never had leave to keep it/u);
}
export function choose(g,route){
  playKey(g,1012);
  assert.match(g.play.narrative,/uncovered lathe/u);
  wire(g,1013,1014);
  const shut=playKey(g,1012);
  assert.ok(shut.every(r=>r.strokes.length===0));
  wire(g,1017,route===1?1015:1016);
}
export function rehearse(g){
  wire(g,1018,1019);
  playKey(g,1021);
  assert.match(g.play.narrative,/wrong mouth|second cue/u);
  wire(g,1018,1020);wire(g,1003,1005);
  const readings=playKey(g,1021);
  assert.ok(readings.every(r=>r.strokes.length>0&&r.strokes.every(mark=>!mark[2])));
  assert.ok(g.play.save().drama.chorus.score&(1<<18));
}
export function hearEnding(g,route){
  const traces=playKey(g,1022);
  assert.ok(traces.every(r=>r.strokes.length===(route===1?3:1)));
  assert.match(g.play.narrative,route===1?/Three wooden knocks/u:/slightly broken voice/u);
  if(route===2)assert.equal(fitting(g,1022).interactive,false);
}
const LOFTS=new Map([[7,firstLoft],[10,throat],[12,tuning]]);
export function investigate(play,scene,route=1){
  const g=new Gestures(play,scene);
  if(scene===36){choose(g,route);return;}
  if(scene===54){rehearse(g);return;}
  LOFTS.get(scene)?.(g);
}
