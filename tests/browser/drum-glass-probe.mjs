import { drawActor } from "../../web/app/cast/company/mara.js";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { advanceGait } from "../../web/app/cast/company/gait/walking.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { strip } from "../../web/app/circles/02-lust/apparatus/drum-paper.js";
import { lookingGlass } from "../../web/app/circles/02-lust/apparatus/drum-glass.js";
import { inGlass,lipY,paperX } from "../../web/app/circles/02-lust/apparatus/drum-landmarks.js";

const motion=()=>({moving:0,distance:0,sitting:0});
function surface(){
  const paper=document.createElement("canvas");paper.width=960;paper.height=540;
  return paper.getContext("2d",{willReadFrequently:true});
}
function image(c,r,ink){
  c.clearRect(0,0,960,540);strip(c,r,ink);lookingGlass(c,r,ink,strip);
}
function company(c,r,bodies){
  c.clearRect(0,0,960,540);
  const {mara,silvio,lead,guide}=bodies;
  if(r.other){
    const q=r.other,s={...r,actorX:q.x,actorWorldX:q.x+r.origin,floorY:q.y,action:null,
      facing:q.facing,locomotion:{mode:0,walked:q.walked,vx:0}};
    advanceGait(guide,s);drawActor(c,s,guide,silvio);
  }
  advanceGait(lead,r);drawActor(c,r,lead,mara);
}
function inspect(prints,point){
  const area=[Math.round(point[0])-5,Math.round(point[1])-4,11,9];
  const [a,b,p]=prints.map(ctx=>ctx.getImageData(...area).data);
  let ink=0,hidden=0;
  for(let i=0;i<a.length;i+=4){
    const delta=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    if(delta<24)continue;
    ink++;if(p[i+3]>100)hidden++;
  }
  return {ink,hidden};
}
function record(r,prints,ink,report){
  const [etched,plain]=prints;
  image(etched,r,ink);
  image(plain,{...r,hammerInk:[0,0]},ink);
  for(const [k,phase] of r.hammerMarks.entries()){
    const x=paperX(phase),y=lipY[k]+2.4;
    const reflected=inspect(prints,inGlass(x,y)),direct=inspect(prints,[x,y]);
    if(reflected.hidden===0)report.clear++;
    if(direct.hidden>2)report.occluded++;
    report.painted=Math.min(report.painted,reflected.ink);
    report.samples++;
  }
  const handDistance=Math.hypot(r.action.handWorldX-r.origin-r.props[2].x,r.action.handY-r.props[2].y);
  report.handError=Math.min(report.handError,handDistance);
}
export async function sightlines(frames){
  const [mara,silvio]=await Promise.all([loadActor("mara"),loadActor("silvio")]);
  const bodies={mara,silvio,lead:motion(),guide:motion()};
  const prints=[surface(),surface(),surface()],ink=engraving(prints[0]);
  const report={painted:Infinity,occluded:0,clear:0,samples:0,handError:Infinity};
  for(const frame of frames){
    company(prints[2],frame,bodies);
    record(frame,prints,ink,report);
  }
  const extent=k=>{
    const at=frames.map(f=>paperX(f.hammerMarks[k]));
    return Math.max(...at)-Math.min(...at);
  };
  return {...report,lowerTravel:extent(1),upperTravel:extent(0)};
}
