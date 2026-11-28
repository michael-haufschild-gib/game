import { getDevice } from "../../web/app/engine/gpu/device.js";
import { paintRegistered } from "../../web/app/scenery/plates/registration.js";
import { wing } from "../../web/app/scenery/plates/wings.js";
import { loadShade } from "../../web/app/cast/shades/paper.js";
import { upstagePlane } from "../../web/app/scenery/upstage/plane.js";
import { recessedScenery } from "../../web/app/scenery/upstage/recess.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";

export function count(a,b,[x,y,w,h],threshold=12){
  let n=0;
  for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++){
    const i=(row*960+col)*4;
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>threshold)n++;
  }
  return n;
}
async function material(scene){
  const art=new Image();
  art.src=new URL("../../web/assets/"+wing(scene)[0]+".webp",import.meta.url);
  await art.decode();
  const media={wall:sheet(),cast:sheet()};
  const scaled=sheet();scaled.getContext("2d").drawImage(art,0,0,960,540);
  paintRegistered(media.wall.getContext("2d"),scaled,scene);
  return media;
}
const companyArt=new Map([[0,["gallery","waiting-coat","gulf-of-sighs","the-box-keepers"]],[7,["whirlwind","storm-people"]],
  [9,["storm-people","whisper-company"]],[15,["the-fourth-bowl"]],[21,["gilt-road","opposite-porters"]],
  [35,["necropolis","buried-company"]],[40,["buried-company"]],[41,["buried-company"]],
  [49,["malebolge","mask-fitter"]],[56,["frozen-clasp"]],[58,["frozen-clasp"]]]);
export async function assay(scene,shots,compare){
  await Promise.all(companyArt.get(scene).map(loadShade));
  const {w,field}=await waterState();
  const up=upstagePlane(w),depth=recessedScenery();
  const device=await getDevice(),stage=await rig(device,await material(scene));
  const frames=[];
  try {
    for(const sample of shots){
      const {dt=0,time=0,without="",advance=1,...local}=sample;
      const state={...local,locations:[local],time,dt,water:0,surfaceField:field};
      const center=local.origin+480;
      depth.paint(state,{center});
      for(let i=0;i<advance;i++)up.paint(state,{center});
      stage.setRecess(depth.image);stage.setRear(up.image);
      state.hasRecess=depth.active && without!=="recess";
      state.hasUpstage=up.active && without!=="people";
      // Produce the comparison through the same public WGSL pipeline. An
      // empty pane array disables the optical body after the actors are drawn.
      if(without==="ice")state.locations=[{...local,props:[]}];
      frames.push(await stage.paint(state,center));
    }
    return compare(...frames);
  } finally {stage.close();device.destroy();}
}
export function firstGallery(shots){
  return assay(0,shots,(full,bare,heard,admitted,original)=>({
    company:count(full,bare,[140,92,710,327]),coat:count(full,heard,[586,201,90,91]),
    procession:count(full,heard,[75,143,282,60],4),seat:count(heard,admitted,[586,201,90,91]),
    aperture:count(full,original,[140,70,174,111]),outside:count(full,original,[482,75,103,64]),
  }));
}
export function secondGallery(shots){
  return assay(7,shots,(loose,wind,joined,bare)=>({
    flight:count(loose,wind,[338,251,230,120]),catch:count(wind,joined,[338,251,230,120]),
    couple:count(joined,bare,[338,251,230,120]),curtain:count(joined,bare,[540,97,75,72]),
  }));
}
export function whisperGallery(shots){
  return assay(9,shots,(leak,sealed,read,bare)=>({
    ear:count(leak,sealed,[710,337,50,64]),paper:count(sealed,read,[696,344,44,43]),
    crouched:count(leak,sealed,[221,338,58,71]),box:count(leak,bare,[775,96,64,83]),
    empty:count(leak,bare,[522,93,83,94]),
  }));
}
