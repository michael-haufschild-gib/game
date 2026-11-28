import { enter } from "../../../game/testing/gestures-fixture.mjs";

export function bench(j){
  const {scene,started,props,feederDepth,progress,complete,basins}=j.snapshot();
  return {scene,started,props,feederDepth,progress,complete,
    basins:basins?.map(b=>({...b,height:b.height?Array.from(b.height):null}))};
}
export async function twoSpecimens(){
  const g=await enter(22),dry=bench(g.play);
  g.move(0,438,367);g.wait(1.5);
  const brass=bench(g.play);
  g.move(1,575,367);g.wait(2);
  return {g,dry,brass,both:bench(g.play)};
}
