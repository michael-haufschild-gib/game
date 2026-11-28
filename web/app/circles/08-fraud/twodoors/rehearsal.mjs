import assert from "node:assert/strict";
import { by,dock,move,take } from "../../../game/testing/gestures-fixture.mjs";
export function stubs(play){
  const read=play.wasm.door_read;
  if(!(read(2)&1)){
    const red=by(play,53,841);
    if(read(0)<.84)move(red,3200,888,342);
    dock(red,3201,3202);
  }
  if(!(read(2)&2)){
    const blue=by(play,54,115);
    if(read(1)>.16)move(blue,3203,66,342);
    dock(blue,3204,3205);
  }
  assert.equal(play.wasm.door_read(2),3);
}
export function bench(play){
  const g=by(play,54,793);
  for(let tick=0;tick<800&&play.wasm.door_read(4)<.999;tick++)play.tick(1/60);
  return g;
}
export function matchEnds(play){
  const read=play.wasm.door_read;
  if(read(11))return by(play,54,793);
  const g=bench(play);
  if(read(7)<1){
    if(Math.abs(read(6)-803)>2)move(g,3206,803,400);
    move(g,3207,836,348);
  }
  if(Math.abs(read(9)+17)>=2.5)move(g,3208,764,366);
  if(Math.abs(read(10)-15)>=2.5)move(g,3209,870,383);
  take(g,3210);assert.equal(play.wasm.door_read(11),1);
  return g;
}
export function deliveries(play,g){
  const read=play.wasm.door_read;
  if(read(12)!==1)take(g,3211);
  if(!read(13))take(g,3215);
  if(!(read(14)&2)){
    const blue=by(play,54,107);
    if(read(25)!==1)take(blue,3232);
    take(blue,3217);
  }
  if(!(read(14)&1))take(by(play,53,859),3216);
  assert.equal(play.wasm.door_read(14),3);
}
export function correction(play,g){
  if(play.wasm.door_read(12)!==2)take(g,3212);
  if(!play.wasm.door_read(16))take(g,3219);
  if(play.wasm.door_read(15)!==4)move(g,3213,881,357);
  take(g,3214);
  assert.equal(play.wasm.door_read(17),1);
}
export function composing(play){
  const g=by(play,60,115),read=play.wasm.door_read;
  const empty=read(20)===0&&read(21)===0&&read(22)===0;
  if(!(read(20)&1))dock(g,3220,3228);
  if(!(read(20)&2))dock(g,3221,3229);
  if(empty||read(21)===3)dock(g,3222,3224);
  if(empty||read(22)===3)dock(g,3223,3225);
  take(g,3227);
  assert.equal(play.wasm.door_read(24),1);
}
export function addressStreet(play,scene){
  if(!play.wasm.door_reset)return;
  if(scene===54&&!play.wasm.door_read(17)){
    stubs(play);const g=matchEnds(play);
    if(play.wasm.door_read(12)===2)correction(play,g);
    else deliveries(play,g);
    by(play,54,797);
  }
  if(scene===60&&!play.wasm.door_read(24))composing(play);
}
