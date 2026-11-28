import { getDevice } from "../../web/app/engine/gpu/device.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { theatreLamp } from "../../web/app/scenery/fittings/footlight.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { scenicWall,serviceWall } from "../../web/app/circles/09-treachery/daylight/scenery.js";
import { cast,drawPuppet } from "../../web/app/cast/company/puppet.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";

function green(pixels,x,y){
  let total=0;
  for(let dy=-5;dy<=5;dy++)total+=pixels[4*(Math.round(x)+(Math.round(y)+dy)*960)+1];
  return total/11;
}
function wick(media,room,x,y){
  const ctx=media.cast.getContext("2d"),prop={kind:4,x,y,visible:true};
  ctx.clearRect(0,0,960,540);
  collectWicks(ctx,room,room.origin);
  ctx.save();ctx.translate(x,y);theatreLamp(ctx,room,prop,engraving(ctx));ctx.restore();finishWicks(ctx);
  return room.practicals[0];
}
async function proof(stage,media,room,section) {
  const [x,y,w,h]=section.box,mid=x+864*w/2172,row=y+440*h/724;
  const left=x+852.6*w/2172,right=x+875.4*w/2172;
  const {field}=await waterState();
  const state={...room,surfaceField:field,water:0,time:0,reducedMotion:true,
    hasUpstage:true,servicePanel:section.box,locations:[room]};
  const frame=()=>stage.paint(state,room.origin+480);
  const samples=p=>[green(p,left,row),green(p,right,row)];
  const lamp=wick(media,room,mid-125,row+15);
  const west=await frame();
  const person=cast(left+(lamp[0]-left)*.19,row+32,.85);
  drawPuppet(media.cast.getContext("2d"),"silvio",person);
  const shaded=await frame();
  wick(media,room,mid+95,row+15);
  const east=await frame();
  return {west:samples(west),east:samples(east),blocked:samples(shaded),edges:[left,right]};
}
export async function woodLight(room){
  const photo=new Image();photo.src=new URL("../../web/assets/treachery/service/service-wall.webp",import.meta.url);
  await photo.decode();
  const section=serviceWall(room),rear=sheet(),media={wall:sheet(),cast:sheet()};
  scenicWall(rear.getContext("2d"),section,photo);
  const device=await getDevice(),stage=await rig(device,media);
  try {stage.setRear(rear);return await proof(stage,media,room,section);}
  finally {stage.close();device.destroy();}
}
