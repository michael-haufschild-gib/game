import { getDevice } from "../../web/app/engine/gpu/device.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { breadline } from "../../web/app/circles/03-gluttony/apparatus/breadline.js";
import { skepAt } from "../../web/app/circles/03-gluttony/breadrace/skep.js";
import { count } from "./shades-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";

function changes(s,moving){
  const wet=[505,330,135,43], well=[478,400,28,19],held=[455,399,18,11];
  const [x,y]=skepAt(moving.breadrace);
  return {wetTrough:count(s.catchment,s.dry,wet,14),tail:count(s.closing,s.dry,[663,377,12,36],9),
    inlet:count(s.closing,s.dry,[376,292,8,11],4),wall:count(s.catchment,s.dry,[708,135,55,55],2),
    wetFlour:count(s.flourDown,s.paste,well,10),control:count(s.flourDown,s.paste,held,3),
    floatingSalt:count(s.afloat,s.salt,well,12),dryComparison:count(s.empty,s.paste,held,5),
    arrived:count(s.weighed,s.oven,[189,394,28,15],12),signed:count(s.weighed,s.oven,[686,322,25,22],14),
    rolling:count(s.weighed,s.travelling,[Math.floor(x-12),Math.floor(y+10),25,15],12)};
}
export async function readBreadRace(states){
  const device=await getDevice(),{field}=await waterState(),plate=await decodePlate(platePath(15));
  await loadPropPicture("oak-beam");
  const wall=sheet(),cast=document.createElement("canvas");cast.width=960;cast.height=540;
  const ctx=cast.getContext("2d",{willReadFrequently:true}),texture=engraving(ctx);
  wall.getContext("2d").drawImage(plate,0,0,960,540);
  const stage=await rig(device,{wall,cast}),paper={},gpu={};
  try {
    for(const [key,r] of Object.entries(states)){
      const s={...r,origin:15*960,time:0,reducedMotion:true,surfaceField:field};
      ctx.clearRect(0,0,960,540);breadline(ctx,s,texture);
      paper[key]=ctx.getImageData(0,0,960,540).data;
      gpu[key]=await stage.paint(s,s.origin+480);
    }
    return {paper:changes(paper,states.travelling),gpu:changes(gpu,states.travelling)};
  }finally{stage.close();device.destroy();}
}
