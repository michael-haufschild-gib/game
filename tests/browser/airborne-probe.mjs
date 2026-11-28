import { Matter } from "../../web/app/effects/airborne/matter.js";
import { paintMatter } from "../../web/app/effects/airborne/paint.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { houseProjection } from "../../web/app/game/compose/projection.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { createStage } from "../../web/app/game/compose/scene.js";

function sheet(w,h){
  const c=document.createElement("canvas");
  c.width=w;c.height=h;return c;
}
function pose(w,site,x){
  w.visit(site);
  const j=createJourney(w,{version:1,scene:site,actorX:x,started:true,machine:machineSave(w)},()=>{});
  const center=site*960+x;
  j.trail.pan(center);j.tick(1/60);
  const state={...j.snapshot(375),renderer:"WebGPU",time:1,dt:0,reducedMotion:false};
  const view={x:center-187.5,y:-10,center,w:375,h:555.77,pixelScale:1.625};
  return {state,view};
}
function frameImage(image){
  const canvas=sheet(390,578),ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0,390,578);
  return {canvas,pixels:ctx.getImageData(0,0,390,578).data};
}
async function photo(painter,view,state,setting){
  painter.draw(view,state,setting);
  const result=await createImageBitmap(painter.canvas);
  try{return frameImage(result);}finally{result.close();}
}
function nearParticle(before,after,marked,px,py){
  let bright=0;
  for(let y=Math.max(0,py-5);y<=Math.min(577,py+5);y++)for(let x=Math.max(0,px-5);x<=Math.min(389,px+5);x++){
    const at=(390*y+x)*4,d=Math.max(...[0,1,2].map(c=>Math.abs(before[at+c]-after[at+c])));
    if(d>6){bright++;marked[at/4]=1;}
  }
  return bright;
}
function visiblePixels(before,after,pieces,view){
  const marked=new Uint8Array(390*578);
  let visible=0;
  for(const p of pieces){
    const px=Math.round((p.x-view.x)*390/view.w),py=Math.round((p.y-view.y)*578/view.h);
    const bright=nearParticle(before,after,marked,px,py);
    if(bright)visible++;
  }
  return {visible,pixels:marked.reduce((a,b)=>a+b,0)};
}
function develop(w,state,view){
  const matter=new Matter(w);
  const live={...state,dt:1/30,reducedMotion:false};
  for(let i=0;i<235;i++)matter.update(live,view);
  return matter.particles;
}
async function photograph(w,stage,project,site,x){
  const {state,view}=pose(w,site,x),plate=await decodePlate(platePath(site));
  const setting={index:site,plates:[plate,plate],daylight:[0,0]};
  stage.paint(state,view);
  const pieces=develop(w,state,view);
  // Both renderers receive the same stage surface before and after the weather.
  const naked=await photo(project,view,state,setting);
  const worn=await exposure(stage,project,view,state,setting,pieces);
  return {image:worn.canvas,gpu:visiblePixels(naked.pixels,worn.pixels,pieces,view),
    canvas:await software(stage,plate,state,setting,view,pieces),particles:pieces.length};
}
async function exposure(stage,project,view,state,setting,pieces){
  paintMatter(stage.plane.getContext("2d"),pieces,view.center-480);
  return photo(project,view,state,setting);
}
async function software(stage,plate,state,setting,view,pieces){
  const canvas=sheet(624,924);
  const flat=canvasRenderer(canvas,plate,stage),fallback={...state,renderer:"Canvas 2D"};
  const render=()=>{flat.draw(view,fallback,setting);return frameImage(canvas);};
  stage.paint(fallback,view);
  const before=render();
  paintMatter(stage.plane.getContext("2d"),pieces,view.center-480);
  const after=render();
  return visiblePixels(before.pixels,after.pixels,pieces,view);
}
function strip(output){
  const canvas=sheet(output.length*300,342),ctx=canvas.getContext("2d");
  ctx.fillStyle="#251f1a";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="#dfcba7";ctx.font="16px Georgia";
  for(const [i,v] of output.entries()){
    ctx.drawImage(v.image,44,153,300,310,i*300,30,300,310);
    ctx.fillText(v.name,i*300+11,20);
  }
  return canvas.toDataURL("image/webp",.9);
}
export async function stageWeather(includeImage){
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports,stage=await createStage(w),initial=await decodePlate(platePath(11));
  const project=await houseProjection(document.createElement("div"),initial,stage);
  try{
    project.canvas.width=624;project.canvas.height=924;
    const output=[];
    for(const [site,x,name] of [[11,108,"The east shutter"],[14,470,"Rain supper"],[28,355,"The ferry reach"],[44,480,"Ash canopy"]]){
      output.push({name,...await photograph(w,stage,project,site,x)});
    }
    return {mode:project.mode,image:includeImage?strip(output):null,sites:output.map(({name,gpu,canvas,particles})=>({name,gpu,canvas,particles}))};
  }finally{project.dispose();}
}
