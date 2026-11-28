import { createJourney } from "../../web/app/game/journey/journey.js";
import { drawActor } from "../../web/app/cast/company/mara.js";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { advanceGait } from "../../web/app/cast/company/gait/walking.js";
import { performerPlane } from "../../web/app/engine/performers.js";
import { getDevice } from "../../web/app/engine/gpu/device.js";
import { garmentGroups } from "./costume-parts-probe.mjs";
import { dyeBoundary } from "./wet-costume-cuff-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";

import { canvasView,coverWater,photo,wetColumns } from "./wet-projectors-probe.mjs";
function afterLanding(w,record,role){
  const j=createJourney(w,record,()=>{}),s=j.snapshot(960);
  if(role==="silvio"){
    const x=j.guide.x;
    Object.assign(s,{actorX:x-s.origin,actorWorldX:x,floorY:w.guide_get(1),
      facing:w.guide_get(5),locomotion:j.guide.locomotion(),action:null});
  }
  return {...s,time:0,reducedMotion:true,dt:0,cameraX:s.origin+480};
}
function pixelGroup(labels,i,y,floor){
  if(labels[i]>238)return "face";
  if(labels[i+1]>238)return "coat";
  if(labels[i+2]>238)return "sleeve";
  return y>floor-15?"boots":"trousers";
}
function count(frames,labels,alpha,floor,columns){
  const [dry,wet]=frames;
  const result={face:0,coat:0,sleeve:0,boots:0,trousers:0,wall:0,water:0};
  for(let i=0;i<dry.length;i+=4){
    const delta=(dry[i]-wet[i])*.27+(dry[i+1]-wet[i+1])*.57+(dry[i+2]-wet[i+2])*.16;
    if(Math.abs(delta)<1.8)continue;
    const y=Math.floor(i/3840);
    if(!alpha[i+3]){
      const b=columns?.[(i/4)%960];
      const inWater=b && (y>=b.canal || (y>=b.level && y<=b.bed));
      result[inWater?"water":"wall"]++;
    }else if(labels[i+3]>245 && delta>0)result[pixelGroup(labels,i,y,floor)]++;
  }
  return result;
}
function print(media,s,art,plane,motion,isWet){
  const c=media.cast.getContext("2d");c.clearRect(0,0,960,540);
  plane.begin(s.renderer==="WebGPU");
  drawActor(c,isWet?s:{...s,wetCostumes:null},motion,art);
}
async function exposure(shared,s,art,mode){
  const {media,stage}=shared,plane=performerPlane(media.cast.getContext("2d")),motion={moving:0,distance:0,sitting:0};
  s={...s,renderer:mode};
  advanceGait(motion,s);
  const labels=garmentGroups(art,{...s,wetCostumes:null},motion);
  const frames=[],covered=[];let alpha,alphaError=0;
  for(const wet of [false,true]){
    print(media,s,art,plane,motion,wet);
    const base=photo(media.cast);
    if(!alpha)alpha=base;
    else for(let i=3;i<base.length;i+=4)alphaError=Math.max(alphaError,Math.abs(base[i]-alpha[i]));
    if(mode==="WebGPU"){
      stage.setPeople(plane.image);frames.push(await stage.paint(s,s.cameraX));
      covered.push(await stage.paint(s,s.cameraX,coverWater));
    }else{
      frames.push(shared.paper(s));covered.push(base);
    }
  }
  const still=count(covered,labels,alpha,s.floorY);
  return {...count(frames,labels,alpha,s.floorY,wetColumns(s)),alphaError,coveredWall:still.wall};
}
export async function readDye(records){
  const {w}=await waterState(),device=await getDevice(),media={wall:sheet(),cast:sheet({willReadFrequently:true})};
  const ctx=media.wall.getContext("2d");ctx.fillStyle="#786657";ctx.fillRect(0,0,960,540);
  const stage=await rig(device,media),paper=canvasView(media),results=[];
  try{
    for(const role of ["mara","silvio"]){
      const art=await loadActor(role),s=afterLanding(w,records[role],role),wrist=dyeBoundary(art);
      for(const mode of ["WebGPU","Canvas 2D"])results.push({role,mode,wrist,...await exposure({media,stage,paper},s,art,mode)});
    }
    return results;
  }finally{stage.close();device.destroy();}
}
