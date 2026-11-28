import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export function atSeat(play,scene,x){
  physicalWalk(play,scene*960+x);
  return new Gestures(play,scene);
}
function id(g,k){
  const p=g.play.snapshot().props.find(o=>o.kind===k);
  assert.ok(p?.visible,"The relief fitting "+k+" must be in the current room");
  return p.id;
}
export function slide(g,k,x,y){g.move(id(g,k),x,y);}
export function dock(g,k,to){g.dock(id(g,k),id(g,to));}
export function press(g,k){g.inspect(id(g,k));}
export function seeBoth(play){
  const bank=atSeat(play,24,927);
  if(!play.wasm.seat_get(3))dock(bank,2100,2111);
  slide(bank,2101,764,305);bank.wait(3.6);
  press(atSeat(play,25,32),2102);
  const rail=atSeat(play,24,781);
  slide(rail,2101,764,337);rail.wait(2.7);
  dock(rail,2103,2104);slide(rail,2105,891,363);press(rail,2106);
  assert.equal(play.wasm.seat_get(8),1,"The service landing and blank receipt identify the same seat");
  return rail;
}
export function supportSeat(g,route){
  if(route===1){slide(g,2109,807,338);dock(g,2110,2113);}
  else{
    for(const kind of [2107,2108]){
      const q=g.item(id(g,kind));
      slide(g,kind,q.x,q.y-18);
    }
    slide(g,2109,905,429);
  }
  assert.equal(g.play.wasm.seat_get(31),route,"The physical support must bear in the chosen bay");
}
export function passReliefSeat(play){
  if(!play.wasm.seat_get)return;
  const g=seeBoth(play);supportSeat(g,2);press(g,2112);g.wait(7.3);
  assert.equal(play.wasm.seat_get(20),2,"Lena must test the lower seat and give Irene her stick");
}
