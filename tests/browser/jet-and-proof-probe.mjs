import { getDevice } from "../../web/app/engine/gpu/device.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { forger } from "../../web/app/circles/08-fraud/apparatus/forger.js";
import { backwardsFrame } from "../../web/app/circles/09-treachery/apparatus/frame.js";
import { Matter } from "../../web/app/effects/airborne/matter.js";
import { count } from "./shades-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";

function proofCount([high,on,low,shifted,repeat]){
  const card=[640,377,43,21],upper=[550,278,89,51];
  return {illuminated:count(on,high,card,10),bothMiss:count(high,low,card,3),
    shutterOnly:count(shifted,on,upper,7),upperFixed:count(on,low,upper,7),
    lowerFixed:count(shifted,on,card,3),wall:count(high,low,[695,113,47,47],2),
    identical:count(high,repeat,card,3)};
}
function waterCount([wet,dry,miss,closed],r){
  const level=Math.ceil(r.props[8].y)+7;
  return {falling:count(wet,dry,[614,308,37,34],6),submerged:count(wet,dry,[615,level,36,7],2),
    gap:count(miss,closed,[494,399,40,11],5),other:count(wet,dry,[404,348,38,55],2),
    sky:count(miss,closed,[795,46,47,66],2),level};
}
async function exposures(device,field,samples,draw,compare){
  const scene=samples[0].scene,plate=await decodePlate(platePath(scene));
  const cast=document.createElement("canvas");cast.width=960;cast.height=540;
  const c=cast.getContext("2d",{willReadFrequently:true});
  const media={wall:sheet(),cast},inks=[],pixels=[];
  media.wall.getContext("2d").drawImage(plate,0,0,960,540);
  const stage=await rig(device,media),texture=engraving(c);
  try{
    for(const sample of samples){
      const s={...sample,origin:scene*960,time:0,reducedMotion:true,surfaceField:field};
      c.clearRect(0,0,960,540);c.save();collectWicks(c,s,s.origin);draw(c,s,texture);finishWicks(c);c.restore();
      inks.push(c.getImageData(0,0,960,540).data);
      pixels.push(await stage.paint(s,s.origin+480));
    }
    return {paper:compare(inks,samples[0]),gpu:compare(pixels,samples[0])};
  }finally{stage.close();}
}
function drainFlight(room){
  const landed=[],m=new Matter({basin_pulse:id=>landed.push(id)});
  const origin=room.scene*960,r={...room,origin};
  const view={x:origin+350,w:375},s={dt:1/60,reducedMotion:false,locations:[r]};
  const rain=()=>m.particles.filter(p=>p.kind==="rain").length;
  for(let n=0;n<115;n++)m.update(s,view);
  const first=landed.length,inAir=rain();r.flow=0;
  for(let n=0;n<130;n++)m.update(s,view);
  return {inAir,after:rain(),lastDrops:landed.length-first,only:landed.every(id=>id===59*8+1)};
}
export async function jetAndProofPixels({proof,caught,miss}){
  await loadPropPicture("oak-beam");
  const {field}=await waterState(),device=await getDevice();
  try{
    const prints=await exposures(device,field,[...proof,proof[0]],forger,proofCount);
    const water=await exposures(device,field,[caught,{...caught,flow:0},miss,{...miss,flow:0}],backwardsFrame,waterCount);
    return {prints,water,flight:drainFlight(caught)};
  }finally{device.destroy();}
}
