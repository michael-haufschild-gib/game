import { bone,loadActor } from "../../web/app/cast/company/mara-parts.js";
import { performer,performerPlane } from "../../web/app/engine/performers.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { lightsInView } from "../../web/app/lighting/incident.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { testimony } from "../../web/app/circles/05-wrath/apparatus/testimony.js";
import { compare,receiverSites,redReadings } from "./ferry-receivers.mjs";
import { sheet } from "./stage-probe.mjs";

const view={center:34*960+480,w:960,h:540,y:0};
const field=new Float32Array(24*128);
function lamps(ctx,r){
  collectWicks(ctx,r,r.origin);testimony(ctx,r,engraving(ctx));finishWicks(ctx);
  ctx.clearRect(0,0,960,540);
  if(!r.practicals.some(p=>p[10]==="ferry-sights"))throw Error("No registered projector at the ferry's painted wick");
  return r.practicals;
}
function gloves(host,room,gpu){
  const {cast,plane,actor,receivers:{palm:{x,y,slope}}}=host;
  const lights=lightsInView(room,view.center-480);
  cast.clearRect(0,0,960,540);plane.begin(gpu,lights);
  performer(cast,x,y+26,.45,c=>bone(c,actor,"hand",[x-10,y-10*slope],[x+10,y+10*slope]),lights);
  if(gpu)host.gpu.setPeople(plane.image);
}
function skinOffsets(host){
  const {x,y}=host.receivers.palm;
  const left=Math.floor(x)-13,top=Math.floor(y)-2,w=27,h=5;
  const alpha=host.cast.getImageData(left,top,w,h).data,indices=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    if(alpha[(j*w+i)*4+3]>250)indices.push(4*((top+j)*960+left+i));
  }
  if(indices.length<12)throw Error("The painted cuff and palm did not cover the instrument "+indices.length);
  return indices;
}
function observe(host,ink,offsets){
  const palm=[];
  for(const i of offsets)palm.push(ink[i],ink[i+1],ink[i+2]);
  return {red:redReadings(ink,host.receivers.sites),palm};
}
async function snap(host,sample,practicals){
  const s={...sample,practicals,time:0,reducedMotion:true,started:true,water:0,surfaceField:field};
  const r={...s,locations:[s]};
  gloves(host,r,true);
  const offsets=skinOffsets(host);
  const gpu=observe(host,await host.gpu.paint(r,view.center),offsets);
  gloves(host,r,false);
  host.project.draw(view,{...r,surface:field},{index:34,plates:[host.neutral,host.neutral]});
  return {gpu,canvas:observe(host,host.target.getImageData(0,0,960,540).data,offsets)};
}
async function energies(host,r,withWick){
  const fittings=lamps(host.cast,{...r,time:0,reducedMotion:true});
  const rest=fittings.filter(p=>p[10]!=="ferry-sights");
  const on=await snap(host,r,fittings),off=await snap(host,r,rest);
  const black=withWick?await snap(host,r,rest.filter(p=>p[2]!==64)):null;
  const result={};
  for(const mode of ["canvas","gpu"]){
    result[mode]=compare(on[mode],off[mode]);
    if(black)result[mode].bare=compare(off[mode],black[mode]).behindWick;
  }
  return result;
}
export async function measureFerry(projectors,samples){
  const neutral=sheet(),paper=neutral.getContext("2d");
  paper.fillStyle="#928a7f";paper.fillRect(0,0,960,540);projectors.gpu.setWall(neutral);
  const host={...projectors,neutral,actor:await loadActor("mara"),plane:performerPlane(projectors.cast),
    receivers:receiverSites(samples)};
  const result={gpu:{},canvas:{}};
  for(const key of ["reading","listing","opposite","arrival"]){
    const values=await energies(host,samples[key],key==="reading");
    for(const mode of Object.keys(result))result[mode][key]=values[mode];
  }
  return result;
}
