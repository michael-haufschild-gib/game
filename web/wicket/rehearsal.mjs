import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function item(g,k){
  const p=g.play.snapshot().props.find(a=>a.kind===k);
  assert.ok(p,"No visible station inventory for material "+k);
  return p.id;
}
const transfer=(g,k,to)=>g.dock(item(g,k),item(g,to));
const slide=(g,k,x,y)=>g.move(item(g,k),x,y);
const touch=(g,k)=>g.inspect(item(g,k));
export function receive(g){
  slide(g,1400,145,404);transfer(g,1401,1403);slide(g,1402,238,379);
  g.wait(1.6);touch(g,1404);
  assert.equal(g.play.wasm.wicket_get(5),2,"The tally must be in Mara’s sash for the return journey");
}
export function compare(g){
  transfer(g,1404,1407);slide(g,1406,821,392);touch(g,1409);
  assert.equal(g.play.wasm.wicket_get(7),1,"Mara should feel the intact reading shutter and the receipt impression");
}
export function remake(g,road){
  const outside=road===1;
  transfer(g,1410,outside?1411:1412);
  slide(g,1413,184,outside?344:406);slide(g,1414,outside?105:220,398);
  touch(g,1415);touch(g,1416);
  assert.equal(g.play.wasm.wicket_get(14),road,"The girl should have tested the counter herself");
}
export function workWicket(play,scene){
  if(!play.wasm.wicket_get)return;
  const g=new Gestures(play,scene);
  if(scene===50)receive(g);
  if(scene===53)compare(g);
  if(scene===55){remake(g,1);physicalWalk(play,scene*960+768);}
}
