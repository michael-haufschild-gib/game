import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";

export function atBench(play,room,x=167){
  physicalWalk(play,room*960+x);
  return new Gestures(play,room);
}
export function fitting(g,kind){
  const p=g.play.snapshot().props.find(v=>v.kind===kind);
  assert.ok(p?.visible,"Supper fitting "+kind+" must be visible to the player in "+g.scene);
  return p.id;
}
export function move(g,id,x,y){g.move(fitting(g,id),x,y);}
export function dock(g,a,b){g.dock(fitting(g,a),fitting(g,b));}
export function cook(play,room,first=1206){
  const g=atBench(play,room);
  if(room===15){
    move(g,1200,107,348);
    const pin=g.item(fitting(g,1202)),distance=first===1206?46:81;
    move(g,1202,pin.x+(pin.x<=201.5?distance:-distance),pin.y);
    assert.ok(play.supper.parcel());
  }else{
    dock(g,1221,1205);move(g,1203,150,392);g.wait(7);
    dock(g,1204,1205);dock(g,1204,first);dock(g,1204,1205);dock(g,1204,first===1206?1207:1206);
    assert.equal(play.wasm.supper_read(5),3);
  }
}
export function lade(play,cart){
  const g=atBench(play,19);
  move(g,1208,cart?192:153,299);
  if(cart)dock(g,1209,1210);
}
export function carry(play,cart){
  const g=atBench(play,21,85);
  dock(g,1212,cart?1213:1214);
  if(!cart)move(g,1215,106+103*play.wasm.supper_read(43),306);
  move(g,1216,310,350);
  g.inspect(fitting(g,1217));
  assert.equal(play.wasm.supper_read(13),cart?1:2);
}
export function afterFlood(play,cart){
  const g=atBench(play,32,77);
  if(!cart)dock(g,1219,1222);
  move(g,1218,265,350);
  assert.equal(play.wasm.supper_read(14),1);
  g.inspect(fitting(g,1220));
}
export function workSupper(play,scene){
  if(!play.wasm.supper_read)return;
  if(scene===15 || scene===17)cook(play,scene);
  if(scene===19)lade(play,false);
  if(scene===21)carry(play,false);
  if(scene===32)afterFlood(play,false);
}
