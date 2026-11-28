import { enter,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { rainWindows } from "./survey.js";
import { rainEar } from "./space.js";

export async function hearTheCourt(){
  const {play}=await enter(14),origin=14*960;
  const stand=x=>{
    physicalWalk(play,origin+x);play.interruptWalk();
    for(let i=0;i<24;i++)play.tick(1/60);
    return rainEar(play.snapshot());
  };
  const arches=rainWindows.map(({box:[x,,w]})=>x+w*.5);
  const pier=rainWindows[0].box[0]+rainWindows[0].box[2];
  const copper=stand(104),open=stand(arches[0]);
  const saved=play.save(),before=play.trail.camera;
  play.trail.resize(375);play.trail.pan(origin+790);
  const browsed=rainEar(play.snapshot()),cameraTravel=Math.abs(before-play.trail.camera);
  const stone=stand((pier+rainWindows[1].box[0])/2);
  return {copper,stone,open,browsed,saved,cameraTravel,
    across:[open,...arches.slice(1).map(stand)]};
}
