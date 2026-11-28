import { getDevice } from "../../web/app/engine/gpu/device.js";
import { basinWater,flumeBack,flumeRims } from "../../web/app/scenery/fittings/flume.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { count } from "./shades-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";

export async function bottomLight(wet){
  await loadPropPicture("wet-lining");
  const device=await getDevice(),{field}=await waterState();
  const media={wall:sheet(),cast:sheet()};
  const background=media.wall.getContext("2d");
  background.fillStyle="#635846";background.fillRect(0,0,960,540);
  const stage=await rig(device,media);
  const c=media.cast.getContext("2d"),wood=engraving(c);
  const regions={scene:0,origin:0,time:0,water:0,props:[],surfaceField:field,hasUpstage:false,hasRecess:false};
  async function print(basins){
    c.clearRect(0,0,960,540);
    flumeBack(c,wood);basinWater(c,{...wet,basins});flumeRims(c);
    return stage.paint(regions);
  }
  try{
    const water=await print(wet.basins);
    const still=await print(wet.basins.map(t=>({...t,height:t.height.map(()=>0)})));
    const none=await print(wet.basins.map(t=>({...t,depth:0})));
    const [,tank]=wet.basins;
    const bottom=Math.max(385,Math.min(455,Math.ceil(472-wet.feederDepth*99/(2.45/3)-wet.basins[0].rise+12)));
    const well=Math.max(380,Math.min(461,Math.ceil(472-99*wet.water-tank.rise+8)));
    return {focusing:count(water,still,[468,bottom,81,466-bottom],2)+count(water,still,[630,well,69,467-well],2),
      wet:count(water,none,[466,330,88,139],4),outside:count(water,still,[378,323,60,91],1),bottom,well};
  }finally{stage.close();device.destroy();}
}
