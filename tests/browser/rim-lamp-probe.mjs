import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { drawActor } from "../../web/app/cast/company/mara.js";
import { advanceGait } from "../../web/app/cast/company/gait/walking.js";
import { performerPlane } from "../../web/app/engine/performers.js";
import { getDevice } from "../../web/app/engine/gpu/device.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { fluxAt } from "../../web/app/lighting/projection.js";
import { burial } from "../../web/app/circles/06-heresy/apparatus/burial.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { loadShade } from "../../web/app/cast/shades/paper.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";

function motion(room){
  const m={distance:0,moving:0,sitting:0};
  advanceGait(m,room);return m;
}
function shoulderRing(s,art){
  const c=sheet().getContext("2d"),paint=c.drawImage;
  let at;
  c.drawImage=function(source,...args){
    const [sx,sy,sw,sh,dx,dy,dw,dh]=args;
    if(source===art.sheet && sx===art.parts.upper.box[0] && sy===art.parts.upper.box[1]){
      // The near sleeve is painted last. The circular brass pivot is centred
      // at (1130,62) on Mara's detached-parts photograph.
      at=this.getTransform().transformPoint({x:dx+(1130-sx)*dw/sw,y:dy+(62-sy)*dh/sh});
    }
    return paint.call(this,source,...args);
  };
  drawActor(c,s,motion(s),art);
  return [Math.floor(at.x)-1,Math.floor(at.y)-1,3,3];
}
function impression(c,s,art,mode,plane){
  c.clearRect(0,0,960,540);s.renderer=mode;
  plane.begin(mode==="WebGPU");
  collectWicks(c,s,s.origin);burial(c,s,engraving(c));finishWicks(c);
  drawActor(c,s,motion(s),art);
}
function mean(a,b,[x,y,w,h]){
  let gain=0;
  for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
    const i=4*((y+dy)*960+x+dx);
    gain+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
  }
  return gain/(w*h);
}
function response(prints,ring){
  const [closed,,wide]=prints;
  return {linen:mean(closed,wide,[627,337,17,14]),stone:mean(closed,wide,[496,332,32,15]),ring:mean(closed,wide,ring)};
}
function reflected(practicals,lip){
  return practicals.reduce((sum,v)=>sum+fluxAt(lip.x,lip.y,v,v.slice(6,10)),0);
}
export async function readRimLamp(samples){
  const {field}=await waterState(),device=await getDevice(),art=await loadActor("mara");
  await loadShade("buried-company");await loadPropPicture("oak-beam");
  const wall=sheet(),cast=sheet({willReadFrequently:true}),c=cast.getContext("2d");
  wall.getContext("2d").drawImage(await decodePlate(platePath(35)),0,0,960,540);
  const stage=await rig(device,{wall,cast}),plane=performerPlane(c),gpu=[],canvas=[],lamps=[],receipts=[];
  try{
    const {actorX,actorWorldX,locomotion,floorY,facing,terrain}=samples[0];
    const stance={actorX,actorWorldX,locomotion,floorY,facing,terrain};
    let ring;
    for(const sample of samples){
      const s={...sample,...stance,reducedMotion:true,time:0,dt:1/60,started:true,surfaceField:field,cameraX:sample.origin+480};
      ring=shoulderRing(s,art);
      impression(c,s,art,"WebGPU",plane);stage.setPeople(plane.image);gpu.push(await stage.paint(s,s.cameraX));
      impression(c,s,art,"Canvas 2D",plane);canvas.push(c.getImageData(0,0,960,540).data);
      const burner=s.props[1];
      const hardware=s.practicals.filter(v=>Math.hypot(v[0]-burner.x+1,v[1]-burner.y+1)<.01);
      lamps.push(hardware);receipts.push(reflected(hardware,s.props[6]));
    }
    return {ring,lamps,reflected:receipts,gpu:response(gpu,ring),canvas:response(canvas,ring)};
  }finally{stage.close();device.destroy();}
}
