import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function walkToFitting(play,scene,x){
  physicalWalk(play,scene*960+x);
  return new Gestures(play,scene);
}
export function part(g,kind){
  const p=g.play.snapshot().props.find(item=>item.kind===kind&&item.visible);
  assert.ok(p,"Absent fitting "+kind+" in the petition hearing");return p.id;
}
export function turn(g,kind,x,y){g.move(part(g,kind),x,y);}
export function until(play,condition,why,frames=2400){
  for(let i=0;i<frames&&!condition();i++)play.tick(1/60);
  assert.ok(condition(),why+" "+JSON.stringify(play.hearing.snapshot(31)));
}
export function deputies(play){
  for(let i=0;i<3&&!play.drama.finished(30);i++){
    const at=play.snapshot().drama.marks[0];
    assert.ok(at,"Ada and the carter must offer their real towel");
    play.down(30*960+at.x,at.y,7);play.up(30*960+at.x,at.y);
    until(play,()=>!play.drama.exchange,"A witness has not received the cloth",6000);
  }
  assert.ok(play.drama.finished(30));
}
export function releasePetitioners(g){
  deputies(g.play);
  g.move(0,598,378);g.dock(1,8);g.move(2,375,397);g.move(3,662,397);g.wait(2);g.proof(9);
  until(g.play,()=>g.play.wasm.hearing_read(0)>0,"Ada must take custody of her own feet");
  return g.play;
}
export function outfit(play,side){
  const g=walkToFitting(play,30,776),read=play.wasm.hearing_read;
  if(side===2){
    turn(g,2200,709.4,378);
    until(play,()=>Boolean(read(22)),"The same gunwale must reach the ink cradle");
  }
  turn(g,2202,side===1?750:810,349);
  turn(g,2203,side===1?830:869,320);
  assert.equal(read(23),side);
  turn(g,2200,737,378);
}
export function boardCompany(play){
  const g=walkToFitting(play,31,65);
  turn(g,2204,43,433);
  until(play,()=>play.wasm.hearing_read(0)===4,"Each petitioner must walk to their own seat");
  return g;
}
export function bringIntoHearing(play,g,side){
  turn(g,2204,43,381);
  const x=side===1?51.8:52.7;
  turn(g,2201,x,404);
  until(play,()=>Boolean(play.wasm.hearing_read(21)),"Both actual eyes must have a view");
  g.inspect(part(g,2206));
  assert.equal(play.wasm.hearing_read(0),5);
}
export function workHearing(play,scene){
  if(scene!==30||play.wasm.hearing_read(0)===5)return;
  until(play,()=>play.wasm.hearing_read(0)>0,"The released skiff is still at the masks");
  outfit(play,1);bringIntoHearing(play,boardCompany(play),1);
}
