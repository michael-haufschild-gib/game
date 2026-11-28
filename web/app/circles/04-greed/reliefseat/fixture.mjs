import { enter } from "../../../game/testing/gestures-fixture.mjs";
export async function raiseRentWheel(){
  const g=await enter(24);
  g.move(2,522,390);g.move(3,376,371);g.move(0,467,332);g.move(1,506,354);g.proof(5);
  return g.play;
}
