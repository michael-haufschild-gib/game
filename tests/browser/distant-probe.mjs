import { createStage } from "../../web/stage/scene.js";
import { decodePlate,platePath } from "../../web/stage/places.js";
import { createProjection } from "../../web/engine/render.js";
import { createJourney } from "../../web/play/journey.js";
import { machineSave } from "../../web/play/checkpoint.js";
import { dressResidents } from "../../web/company/resident-paper.js";

const sites=[
  [6,635,283,3,4],[27,535,338,2.5,3],[34,440,383,2,3],
  [42,676,349,0,0],[52,690,326,0,3],[63,540,357,1,4],
];
function canvas(width,height) {
  const sheet=document.createElement("canvas");sheet.width=width;sheet.height=height;
  return sheet;
}
function initial(w,scene) {
  w.visit(scene);
  const j=createJourney(w,{version:1,started:true,scene,actorX:378,machine:machineSave(w)},()=>{});
  const center=scene*960+480;
  j.trail.pan(center);
  const state={...j.snapshot(960),time:1.4,dt:1/32,reducedMotion:true,renderer:"WebGPU"};
  return {state,view:{x:center-480,y:0,center,w:960,h:540,scale:1}};
}
function scoreState(state, beat, phase, time) {
  const scene=state.scene;
  const updates={complete:phase===2 || (scene===6 && phase>0),progress:phase/2,shadowX:0};
  const drama={...state.drama,performed:beat,choices:[0,0,1,0].slice(0,Math.ceil(beat))};
  return {...state,time,reducedMotion:false,locations:state.locations.map(r=>r.scene===scene?{...r,...updates,drama}:r)};
}
function callCue(stage,state,view,site,at) {
  const [scene,,,turn,end]=site;
  const to=at===0?0:at===1?Math.ceil(turn):end;
  if(at===0) {
    stage.upstage.paint(scoreState(state,0,0,2),view);
    return;
  }
  // Call the score once per 0.2 s of simulation. The centre frame catches
  // the actual move, including the nib between first and second names.
  let start=at===1?2:5;
  const stop=at===1?4.8:12;
  if(scene===27 && at===1) {
    stage.upstage.paint(scoreState(state,2,1,2.2),view);
    start=2.2;
  }
  for(let t=start+.2;t<stop;t+=.2) {
    const next=scoreState(state,to,at,t);
    if(scene===52 && at===1) next.locations.find(r=>r.scene===scene).complete=true;
    stage.upstage.paint(next,view);
  }
}
async function stamp(renderer,state,view,setting,read) {
  renderer.draw(view,state,setting);
  const image=await createImageBitmap(renderer.canvas);
  read.drawImage(image,0,0);image.close();
  return read.getImageData(0,0,960,540);
}
function difference(a,b) {
  let count=0;
  for(let i=0;i<a.length;i+=4) {
    const distance=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    if(distance>18)count++;
  }
  return count;
}
function paste(sheet,read,at,phase,site,caption) {
  const x=phase*320,y=at*155;
  const [,cx,cy]=site;
  sheet.drawImage(read.canvas,cx-157,cy-91,314,123,x+3,y+2,314,123);
  sheet.fillStyle="#eadcc9";sheet.font="14px Georgia";sheet.fillText(caption,x+6,y+145);
}
async function rehearsal(prod,site,at) {
  const {w,stage,renderer,read,sheet}=prod;
  const [scene]=site, {state,view}=initial(w,scene);
  const photo=await decodePlate(platePath(scene));
  const setting={index:scene,plates:[photo,photo],daylight:scene===63?[1,1]:[0,0]};
  stage.paint(state,view);
  state.hasUpstage=false;
  const empty=await stamp(renderer,state,view,setting,read);
  let last,first,visible=0;
  for(const phase of [0,1,2]) {
    callCue(stage,state,view,site,phase);
    state.hasUpstage=stage.upstage.active;
    const image=await stamp(renderer,state,view,setting,read);
    if(phase===0)first=image;
    last=image;
    visible=Math.max(visible,difference(empty.data,image.data));
    const title=phase===0?state.sceneName:phase===1?"At the cue":"Afterwards";
    paste(sheet,read,at,phase,site,title);
  }
  return {scene,visible,changed:difference(first.data,last.data)};
}
export async function rehearseDistantCompany() {
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports,stage=await createStage(w);
  await dressResidents();
  const image=canvas(960,930),sheet=image.getContext("2d");
  sheet.fillStyle="#201c19";sheet.fillRect(0,0,image.width,image.height);
  const read=canvas(960,540).getContext("2d",{willReadFrequently:true});
  const renderer=await createProjection(document.createElement("div"),await decodePlate(platePath(6)),stage);
  if(renderer.mode!=="WebGPU")throw Error("The distant company rehearsal requires the real depth compositor");
  renderer.canvas.width=960;renderer.canvas.height=540;
  const results=[];
  try {
    for(const [at,site] of sites.entries())results.push(await rehearsal({w,stage,renderer,read,sheet},site,at));
  } finally {renderer.dispose();}
  return {results,proof:image.toDataURL("image/webp",.90)};
}
