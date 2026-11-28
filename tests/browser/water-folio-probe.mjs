import { getDevice } from "../../web/app/engine/gpu/device.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { waterWrites } from "../../web/app/circles/06-heresy/apparatus/water.js";
import { readingGlass } from "../../web/app/circles/06-heresy/waterfolio/ink.js";
import { count } from "./shades-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";

function compare(s){
  return {angle:count(s.miss,s.ready,[548,188,133,50],7),meniscus:count(s.wet,s.dry,[398,340,84,52],7),
    pin:count(s.ready,s.wet,[677,191,14,49],4),join:count(s.dry,s.returned,[526,329,156,73],7),
    untouched:count(s.ready,s.wet,[728,141,35,30],2),
    visibleInk:count(s.ready,s.readyBlank,[553,189,126,50],3),woodInk:count(s.far,s.farBlank,[553,189,126,50],1)};
}
export async function folioReadings(samples){
  await loadPropPicture("oak-beam");
  const {field}=await waterState(),device=await getDevice();
  const wall=sheet(),cast=document.createElement("canvas");cast.width=960;cast.height=540;
  const c=cast.getContext("2d",{willReadFrequently:true}),texture=engraving(c);
  wall.getContext("2d").drawImage(await decodePlate(platePath(39)),0,0,960,540);
  const stage=await rig(device,{wall,cast}),ink={},lit={};
  try{
    for(const [key,r] of Object.entries(samples)){
      const s={...r,origin:39*960,time:0,reducedMotion:true,surfaceField:field};
      c.clearRect(0,0,960,540);waterWrites(c,s,texture);
      ink[key]=c.getImageData(0,0,960,540).data;
      lit[key]=await stage.paint(s,s.origin+480);
      if(key==="ready" || key==="far"){
        readingGlass(c,s,[null,null]);
        ink[key+"Blank"]=c.getImageData(0,0,960,540).data;
        lit[key+"Blank"]=await stage.paint(s,s.origin+480);
      }
    }
    return {paper:compare(ink),gpu:compare(lit)};
  }finally{stage.close();device.destroy();}
}
