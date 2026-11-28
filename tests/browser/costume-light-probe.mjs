import { getDevice } from "../../web/app/engine/gpu/device.js";
import { performerPlane } from "../../web/app/engine/performers.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { createRigging } from "../../web/app/game/compose/rigging.js";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { drawActor } from "../../web/app/cast/company/mara.js";
import { advanceGait } from "../../web/app/cast/company/gait/walking.js";
import { warmCostume } from "../../web/app/lighting/relighting/atlas.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";
import { garmentGroups,readCostume } from "./costume-parts-probe.mjs";
import { retainCanvasAlbedo } from "./costume-matte-probe.mjs";

const worldX=1364,actorX=404,origin=960,center=1440;
const photo=canvas=>canvas.getContext("2d").getImageData(0,0,960,540).data;

function measuredPaper(){
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  canvas.getContext("2d",{willReadFrequently:true});
  return canvas;
}
export async function lampAt(save){
  const {w}=await waterState(),j=createJourney(w,save,()=>{});
  const room=j.snapshot(960),apparatus=await createRigging(),c=sheet().getContext("2d");
  collectWicks(c,room,origin);apparatus.draw(c,room);finishWicks(c);
  if(room.scene!==1 || room.practicals.length!==1)throw Error("The lit rail is missing from the saved scene");
  return room.practicals[0];
}
function pose(facing,wardrobe,source,renderer,field){
  const room={scene:1,origin,practicals:[source]};
  return {...room,locations:[room],renderer,reducedMotion:true,water:0,surfaceField:field,
    cameraX:center,actorX,actorWorldX:worldX,floorY:423,facing,wardrobe,dt:1/60,time:0,t:0,
    locomotion:{mode:0,walked:worldX,vx:0}};
}
function cast(paper,art,state){
  const c=paper.getContext("2d");c.clearRect(0,0,960,540);
  const plane=performerPlane(c);
  plane.begin(state.renderer==="WebGPU");
  const motion={distance:0,moving:0,sitting:0};
  advanceGait(motion,state);
  drawActor(c,state,motion,art);
  return {mask:plane.image,motion};
}
function flatMask(mask){
  const flat=sheet(),c=flat.getContext("2d");
  c.drawImage(mask,0,0);c.globalCompositeOperation="source-in";
  c.fillStyle="#000";c.fillRect(0,0,960,540);
  return flat;
}
function changedAlpha(first,second){
  let error=0,at=0,count=0;
  for(let i=3;i<first.length;i+=4){
    const d=Math.abs(first[i]-second[i]);
    if(d>0)count++;
    if(d>error){error=d;at=i;}
  }
  return {error,count,at:[Math.floor(at/4)%960,Math.floor(at/3840)],from:first[at],to:second[at]};
}
async function exposed(stage,mask,states){
  stage.setPeople(mask);
  return [await stage.paint(states[0],center),await stage.paint(states[1],center)];
}
async function measure(rigging,art,facing,wardrobe){
  const {stage,media,sources,field}=rigging;
  const states=sources.map(lamp=>pose(facing,wardrobe,lamp,"WebGPU",field));
  const {mask,motion}=cast(media.cast,art,states[0]);
  const packed=photo(mask),albedo=photo(media.cast);
  const groups=garmentGroups(art,states[0],motion);
  const prints=await exposed(stage,mask,states),flats=await exposed(stage,flatMask(mask),states);
  const gpu=readCostume(packed,groups,[...prints,...flats]);
  const canvas=sources.map(lamp=>{
    const original=retainCanvasAlbedo(media.cast,()=>cast(media.cast,art,pose(facing,wardrobe,lamp,"Canvas 2D",field)));
    return {original,image:photo(media.cast)};
  });
  return {role:art.role,facing,changedSleeves:Boolean(wardrobe),gpu,
    canvas:readCostume(packed,groups,[...canvas.map(p=>p.image),...canvas.map(p=>p.original)]),
    alpha:[changedAlpha(packed,albedo),...canvas.map(p=>changedAlpha(p.image,p.original))]};
}
export async function examineCostumes(saves){
  if(!await warmCostume())throw Error("The registered costume atlas did not decode");
  const west=await lampAt(saves[0]),east=await lampAt(saves[1]);
  const {field}=await waterState(),device=await getDevice(),media={wall:sheet(),cast:measuredPaper()};
  const wall=media.wall.getContext("2d");wall.fillStyle="#817968";wall.fillRect(0,0,960,540);
  const stage=await rig(device,media);
  try{
    const rigging={stage,media,sources:[east,west],field},samples=[];
    for(const role of ["mara","silvio"]){
      const art=await loadActor(role);
      for(const facing of [-1,1])samples.push(await measure(rigging,art,facing,null));
      if(role==="silvio")samples.push(await measure(rigging,art,1,
        {owner:"silvio",confessing:true,held:1,rolled:true,rolledOther:true}));
    }
    return {west,east,samples};
  }finally{stage.close();device.destroy();}
}
