import { createJourney } from "../../web/app/game/journey/journey.js";
import { drawActor } from "../../web/app/cast/company/mara.js";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { advanceGait } from "../../web/app/cast/company/gait/walking.js";

const dt=1/60;
async function engine(){
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  return (await WebAssembly.instantiateStreaming(response)).instance.exports;
}
function canvas(){
  const c=document.createElement("canvas");c.width=400;c.height=540;
  return c.getContext("2d",{willReadFrequently:true});
}
function boots(ctx,image){
  const real=ctx.drawImage,points=[];
  ctx.drawImage=function(source,...args){
    const r=image.parts.shoe.box;
    if(source===image.sheet&&args[0]===r[0]&&args[1]===r[1]){
      const point=this.getTransform().transformPoint(new DOMPoint(0,82));
      points.push(point);
    }
    return real.call(this,source,...args);
  };
  return points;
}
function picture(ctx,art,state,motion,points,left){
  points.length=0;
  ctx.resetTransform();ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.translate(-left,0);
  drawActor(ctx,state,motion,art);
  return points.map(p=>[p.x+left,p.y]);
}
function onQuay(w,scene,x){
  w.visit(scene);
  const machine=Array.from({length:w.save_len()},(_,i)=>w.save(i));
  return createJourney(w,{version:1,started:true,scene,machine,actorX:x},()=>{});
}
async function opening(){
  const w=await engine(),j=onQuay(w,0,249),art=await loadActor("mara");
  const ctx=canvas(),points=boots(ctx,art),motion={moving:0,distance:0,sitting:0};
  let last=null,travel=0,pairs=0;
  for(const [x,y] of [[325,406],[491,286]]){j.down(x,y,6);j.up(x,y);}
  for(let i=0;i<590;i++){
    j.tick(dt);const s=j.snapshot();s.dt=dt;
    advanceGait(motion,s);
    const ink=picture(ctx,art,s,motion,points,245);
    if(last&&s.facing===-1&&s.action?.contacted&&s.actorWorldX-last.x>.2){
      const plant=ink.some(([x,y],k)=>Math.abs(x-last.ink[k][0])<.08&&Math.abs(y-423)<.12);
      if(plant){travel+=s.actorWorldX-last.x;pairs++;}
    }
    last={x:s.actorWorldX,ink};
  }
  return {pairs,travel,hitched:w.save(0)===1};
}
async function undercroft(){
  const w=await engine(),scene=3,j=onQuay(w,4,45);
  const artists=await Promise.all([loadActor("mara"),loadActor("silvio")]);
  const wx=scene*960+842,results=[];
  for(const [i,art] of artists.entries()){
    if(i===0)w.actor_reset(wx,j.trail.gate);else w.guide_reset(wx,j.trail.gate);
    const get=i===0?w.actor_get:w.guide_get,s=j.snapshot();
    s.floorY=get(1);s.actorWorldX=wx;s.actorX=842;s.facing=i?-1:1;s.dt=dt;
    s.locomotion={mode:get(4),walked:get(15),soleHeight:x=>w.sole_height(i,x)};
    const m={moving:0,distance:0,sitting:0},surface=canvas(),points=boots(surface,art);
    advanceGait(m,s);
    const ink=picture(surface,art,s,m,points,680);
    const difference=Math.abs(ink[1][1]-ink[0][1]);
    const error=Math.max(...ink.map(([x,y])=>Math.abs(w.sole_height(i,scene*960+x)-y)));
    const material=points.map(p=>{
      const pixels=surface.getImageData(Math.round(p.x)-3,Math.round(p.y)-6,7,9).data;
      return pixels.filter((_,index)=>index%4===3).reduce((a,n)=>a+Number(n>80),0);
    });
    results.push({difference,error,material});
  }
  return results;
}
export async function examineBoots(){
  return {backing:await opening(),slope:await undercroft()};
}
