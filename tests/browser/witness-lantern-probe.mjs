import { getDevice } from "../../web/app/engine/gpu/device.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { drawDeposition } from "../../web/app/circles/05-wrath/apparatus/deposition.js";
import { testimony } from "../../web/app/circles/05-wrath/apparatus/testimony.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { loadWitnessCuts } from "../../web/app/circles/05-wrath/witness-lantern/cuts.js";
import { measureFerry } from "./ferry-optics-probe.mjs";
import { difference,rig,sheet } from "./stage-probe.mjs";

const view={center:34*960+480,w:960,h:540,y:0};
function receipts(p){
  return {fist:difference(p.contact,p.apart,602,270,637,303),defence:difference(p.contact,p.apart,633,271,667,304),
    unlitFaces:difference(p.aligned,p.spent,602,270,667,304),
    caught:difference(p.aligned,p.listing,641,351,658,367),deep:difference(p.aligned,p.lowWater,641,351,658,367),
    thread:difference(p.aligned,p.announced,609,346,633,354)};
}
function paint(ctx,s,grain){
  ctx.clearRect(0,0,960,540);collectWicks(ctx,s,s.origin);
  testimony(ctx,s,grain);drawDeposition(ctx,s);finishWicks(ctx);
}
async function collect(host,states){
  const {gpu,project,wall,cast,target}=host;
  const onGpu={},onCanvas={},field=new Float32Array(24*128),grain=engraving(cast);
  for(const [name,sample,time] of states){
    const s={...sample,time,reducedMotion:false,started:true,surfaceField:field,water:0,
      renderer:"WebGPU"};
    paint(cast,s,grain);onGpu[name]=await gpu.paint({...s,locations:[s]},view.center);
    s.renderer="Canvas 2D";paint(cast,s,grain);
    project.draw(view,{...s,locations:[s],surface:field},{index:34,plates:[wall,wall]});
    onCanvas[name]=target.getImageData(0,0,960,540).data;
  }
  return {gpu:receipts(onGpu),canvas:receipts(onCanvas)};
}
export async function publicWitnessProjection(s){
  const art=await loadWitnessCuts();
  if(art.some(a=>!a))throw Error("The original lantern slides or the paired cuff were unavailable");
  const wall=sheet(),cast=sheet({willReadFrequently:true}),blank=sheet(),canvas=sheet({willReadFrequently:true}),device=await getDevice();
  wall.getContext("2d").drawImage(await decodePlate(platePath(34)),0,0,960,540);
  const gpu=await rig(device,{wall,cast});
  const project=canvasRenderer(canvas,wall,{plane:cast,flies:blank,upstage:{active:false}});
  const states=[["contact",s.arrival,0],["apart",s.arrival,Math.PI/2.05],
    ["announced",s.announced,0],["lowWater",s.lowWater,0],["listing",s.listing,0],
    ["aligned",s.reading,0],["spent",s.reading,Math.PI/2.05]];
  try{
    const host={gpu,project,wall,cast:cast.getContext("2d"),target:canvas.getContext("2d")};
    const ink=await collect(host,states),light=await measureFerry(host,s);
    for(const k of Object.keys(ink))ink[k].light=light[k];
    return ink;
  }
  finally{project.close();gpu.close();device.destroy();}
}
