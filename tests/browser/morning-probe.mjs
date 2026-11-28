import { getDevice } from "../../web/app/engine/gpu/device.js";
import { loadShade } from "../../web/app/cast/shades/paper.js";
import { recessedScenery } from "../../web/app/scenery/upstage/recess.js";
import { upstagePlane } from "../../web/app/scenery/upstage/plane.js";
import { count } from "./shades-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";
import { morningLight } from "./morning-light-probe.mjs";

const join=63*960;
function picture(sample,field){
  const rooms=[62,63].map(scene=>({scene,origin:scene*960,props:[],terrain:[],morning:{...sample,seam:join-scene*960}}));
  return {scene:62,locations:rooms,time:0,dt:0,water:0,surfaceField:field,reducedMotion:true};
}
export async function projection(samples){
  await Promise.all(["frozen-morning","street-before-morning","the-fruit-seller"].map(loadShade));
  const device=await getDevice(),media={wall:sheet(),cast:sheet()};
  const ctx=media.wall.getContext("2d");ctx.fillStyle="#595256";ctx.fillRect(0,0,960,540);
  const stage=await rig(device,media),{w,field}=await waterState();
  const opening=recessedScenery(),cast=upstagePlane(w),images=[],lights=[];
  try{
    for(const sample of samples){
      const state=picture(sample,field),view={center:join};
      opening.paint(state,view);cast.paint(state,view);
      stage.setRear(cast.image);stage.setRecess(opening.image);
      state.hasRecess=opening.active;state.hasUpstage=cast.active;
      images.push(await stage.paint(state,join));
      lights.push(await morningLight(stage,state,join));
    }
    const [ice,pivot,full,empty]=images;
    return {lights,press:count(ice,empty,[295,140,180,254]),square:count(ice,empty,[485,140,180,254]),
      open:count(ice,pivot,[305,145,345,238]),outside:count(ice,pivot,[65,220,75,120]),
      hands:count(full,empty,[349,251,72,94],4),stillStreet:count(full,empty,[525,150,143,177])};
  }finally{stage.close();device.destroy();}
}
