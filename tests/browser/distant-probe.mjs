import { createStage } from "../../web/app/game/compose/scene.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { houseProjection } from "../../web/app/game/compose/projection.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { dressResidents } from "../../web/app/cast/company/resident-paper.js";
import { scoredCompany } from "../../web/app/cast/upstage-company/index.js";
import { scoredScenes } from "../../web/app/cast/upstage-company/index.js";

// The beat each scored company answers at its cue, and the beat it keeps
// afterwards. A company added to the score needs its cue described here.
const cues=new Map([[6,[3,4]],[27,[2.5,3]],[34,[2,3]],[42,[0,0]],[52,[0,3]],[63,[1,4]]]);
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
function callCue(take,at,perform) {
  const {state}=take,scene=state.scene,[turn,end]=take.cue;
  const to=at===0?0:at===1?Math.ceil(turn):end;
  if(at===0) {
    perform(scoreState(state,0,0,2));
    return;
  }
  // Call the score once per 0.2 s of simulation. The centre frame catches
  // the actual move, including the nib between first and second names.
  let start=at===1?2:5;
  const stop=at===1?4.8:12;
  if(scene===27 && at===1) {
    perform(scoreState(state,2,1,2.2));
    start=2.2;
  }
  for(let t=start+.2;t<stop;t+=.2) {
    const next=scoreState(state,to,at,t);
    if(scene===52 && at===1) next.locations.find(r=>r.scene===scene).complete=true;
    perform(next);
  }
}
async function stamp(renderer,take,read) {
  renderer.draw(take.view,take.state,take.setting);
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
function paste(prod,take,phase) {
  const {sheet,read}=prod,x=phase*320,y=take.row*155,[left,top,width,height]=take.box;
  sheet.drawImage(read.canvas,left,top,width,height,x+3,y+2,width,height);
  const caption=phase===0?take.state.sceneName:phase===1?"At the cue":"Afterwards";
  sheet.fillStyle="#eadcc9";sheet.font="14px Georgia";sheet.fillText(caption,x+6,y+145);
}
// A rear company, with the near apparatus and cast held in place so the
// differences come from the people behind the stage.
async function behind(prod,take) {
  const {stage,renderer,read}=prod,{state,view}=take;
  state.hasUpstage=false;
  const empty=await stamp(renderer,take,read);
  let first,last,visible=0;
  for(const phase of [0,1,2]) {
    callCue(take,phase,next=>stage.upstage.paint(next,view));
    state.hasUpstage=stage.upstage.active;
    const image=await stamp(renderer,take,read);
    first??=image;last=image;
    visible=Math.max(visible,difference(empty.data,image.data));
    paste(prod,take,phase);
  }
  return {visible,changed:difference(first.data,last.data)};
}
// The silhouettes the stage hands the compositor as its performers, read
// around the company's own place.
function performers(stage,read,box) {
  read.clearRect(0,0,960,540);read.drawImage(stage.people,0,0);
  const alpha=read.getImageData(...box).data;
  return alpha.filter((_,i)=>i%4===3);
}
// Composited pixels inside the company's silhouette that the house light
// actually reaches: a performer the compositor dropped into darkness does not count.
function litSilhouette(alpha,image,[left,top,width]) {
  let lit=0;
  for(const [i,a] of alpha.entries()) {
    if(a<=18)continue;
    const at=((top+Math.floor(i/width))*960+left+i%width)*4;
    if(image.data[at]+image.data[at+1]+image.data[at+2]>72)lit++;
  }
  return lit;
}
// A company a workshop stages in front. Time is held and motion reduced so
// only the people answering the cue can change in the composited frame.
async function inFront(prod,take) {
  const {stage,renderer,read}=prod,{state,view,box}=take;
  let first,last,visible=0;
  for(const phase of [0,1,2]) {
    callCue(take,phase,next=>stage.paint({...next,time:state.time,dt:0,reducedMotion:true},view));
    const people=performers(stage,read,box);
    const image=await stamp(renderer,take,read);
    first??=image;last=image;
    visible=Math.max(visible,litSilhouette(people,image,box));
    paste(prod,take,phase);
  }
  return {visible,changed:difference(first.data,last.data)};
}
// Mara stands at the rehearsal mark; a company staged in front of her place
// would be judged on her pixels.
function clearOfMara(state,box,scene) {
  const mara=state.actorWorldX-scene*960;
  if(mara>box[0]-30 && mara<box[0]+box[2]+30)throw Error("Mara stands in the company's place in scene "+scene+"; rehearse her elsewhere");
}
async function rehearsal(prod,scene,row) {
  const cue=cues.get(scene);
  if(!cue)throw Error("No cue is rehearsed for the company scored in scene "+scene);
  const {state,view}=initial(prod.w,scene);
  const photo=await decodePlate(platePath(scene));
  const setting={index:scene,plates:[photo,photo],daylight:scene===63?[1,1]:[0,0]};
  prod.stage.paint(state,view);
  const company=scoredCompany(state.locations.find(r=>r.scene===scene));
  const left=Math.max(0,Math.round(company.x-157)),top=Math.max(0,Math.round(company.y-101));
  const box=[left,top,Math.min(314,960-left),Math.min(123,540-top)];
  const take={state,view,setting,cue,row,box};
  const staged=company.behind?"behind":"in front";
  if(!company.behind)clearOfMara(state,box,scene);
  return {scene,staged,...await (company.behind?behind:inFront)(prod,take)};
}
export async function rehearseDistantCompany() {
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports,stage=await createStage(w);
  await dressResidents();
  const image=canvas(960,scoredScenes.size*155),sheet=image.getContext("2d");
  sheet.fillStyle="#201c19";sheet.fillRect(0,0,image.width,image.height);
  const read=canvas(960,540).getContext("2d",{willReadFrequently:true});
  const renderer=await houseProjection(document.createElement("div"),await decodePlate(platePath(6)),stage);
  if(renderer.mode!=="WebGPU")throw Error("The distant company rehearsal requires the real depth compositor");
  renderer.canvas.width=960;renderer.canvas.height=540;
  const results=[];
  try {
    for(const [row,scene] of [...scoredScenes].entries())results.push(await rehearsal({w,stage,renderer,read,sheet},scene,row));
  } finally {renderer.dispose();}
  return {results,proof:image.toDataURL("image/webp",.90)};
}
