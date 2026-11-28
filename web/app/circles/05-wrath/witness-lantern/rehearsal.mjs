import { enter } from "../../../game/testing/gestures-fixture.mjs";

export const origin=34*960;
function take(g){
  const s=g.play.snapshot();
  const {scene,props,shadowX,seatShadowX,feederDepth,complete,origin,deposition,terrain}=s;
  return {save:g.play.save(),sample:{scene,props,shadowX,seatShadowX,feederDepth,complete,origin,deposition,terrain}};
}
export async function setLantern(){
  const g=await enter(34);
  const arrival=take(g);
  g.dock(8,9);const announced=take(g);
  g.dock(3,5);g.move(2,378,371);const lowWater=take(g);
  g.move(1,472,369.5);g.wait(3.6);const listing=take(g);
  g.move(0,406.5,380);g.wait(3.6);const reading=take(g);
  return {g,arrival,announced,lowWater,listing,reading};
}
