import { getDevice } from "../../web/app/engine/gpu/device.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { chapel } from "../../web/app/circles/06-heresy/apparatus/chapel.js";
import { photographedChapel } from "../../web/app/circles/06-heresy/chapel-stock/projection-probe.mjs";
import { difference,rig,sheet } from "./stage-probe.mjs";

const view={center:36*960+480,w:960,h:540,y:0};
function drawCast(c,s){
  c.clearRect(0,0,960,540);collectWicks(c,s,s.origin);chapel(c,s);finishWicks(c);
}
function brightness(p,x,y,w,h){
  let value=0;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const k=4*(j*960+i);value+=(p[k]+p[k+1]+p[k+2])/3;
  }
  return value/(w*h);
}
function receipts(p){
  const solid=(a,x,y)=>brightness(a,x,y,6,3);
  return {receiver:solid(p.lit,654,294)-solid(p.missed,654,294),
    offLine:Math.abs(solid(p.lit,654,301)-solid(p.missed,654,301)),
    emission:difference(p.fed,p.clear,435,292,508,354),
    outside:difference(p.fed,p.clear,760,230,780,245),
    withSoot:solid(p.lit,654,294)-solid(p.fed,654,294)};
}
async function exposures(samples,project,stage,c,canvas,wall){
  const screens={gpu:{},canvas:{}},field=new Float32Array(24*128);
  const target=canvas.getContext("2d");
  for(const [name,snapshot] of Object.entries(samples)){
    const s={...snapshot,started:true,reducedMotion:true,water:0,time:4,surfaceField:field};
    s.renderer="WebGPU";drawCast(c,s);screens.gpu[name]=await stage.paint({...s,locations:[s]},view.center);
    s.renderer="Canvas 2D";drawCast(c,s);
    project.draw(view,{...s,locations:[s],surface:field},{index:36,plates:[wall,wall]});
    screens.canvas[name]=target.getImageData(0,0,960,540).data;
  }
  return {gpu:receipts(screens.gpu),canvas:receipts(screens.canvas)};
}
export async function publicChapelLight(samples){
  const stock=await photographedChapel(samples.banked,samples.lit);
  const wall=sheet(),blank=sheet(),cast=sheet(),canvas=sheet({willReadFrequently:true}),device=await getDevice();
  const c=cast.getContext("2d"),w=wall.getContext("2d");
  w.drawImage(await decodePlate(platePath(36)),0,0,960,540);
  const stage=await rig(device,{wall,cast});
  const project=canvasRenderer(canvas,wall,{plane:cast,flies:blank,upstage:{active:false}});
  try{return {stock,...await exposures(samples,project,stage,c,canvas,wall)};}
  finally{project.close();stage.close();device.destroy();}
}
