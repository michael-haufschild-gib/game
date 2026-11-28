import { enter,by,dock } from "../../../game/testing/gestures-fixture.mjs";
import { witness } from "./rehearsal.mjs";
export async function paidRail(){
  const g=await enter(25);
  g.move(1,477,319);g.move(2,531,367);g.inspect(3);g.wait(3);
  g.move(0,525,394);g.proof(4);g.wait(.2);
  return g.play;
}
export async function returnToLanding(candle){
  const g=await enter(29),p=g.play;
  const receive=witness(p);
  if(candle){dock(receive,2710,2709);dock(receive,2709,2708);}
  else dock(receive,2700,2708);
  const at=by(p,29,733);at.wait(.2);
  return at;
}
