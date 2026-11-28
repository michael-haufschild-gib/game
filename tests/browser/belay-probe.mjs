import { createJourney } from "../../web/play/journey.js";
import { loadActor } from "../../web/company/mara-parts.js";
import { drawActor } from "../../web/company/mara.js";
import { handling } from "../../web/company/tools.js";
import { advanceGait } from "../../web/company/gait/walking.js";

function recorder(ctx,art) {
  const hands=[],original=ctx.drawImage,part=art.parts.hand;
  ctx.drawImage=function(img,...args){
    if(img===art.sheet && args[0]===part.box[0] && args[1]===part.box[1]){
      const point=new DOMPoint(part.end[0]-part.pivot[0],part.end[1]-part.pivot[1]);
      hands.push(this.getTransform().transformPoint(point));
    }
    original.call(this,img,...args);
  };
  return hands;
}
function pixels(ctx,x,y){
  const a=ctx.getImageData(Math.round(x)-2,Math.round(y)-2,5,5).data;
  let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>36)n++;
  return n;
}
async function actors(){
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const w=(await WebAssembly.instantiateStreaming(response)).instance.exports;
  w.visit(0);
  const machine=Array.from({length:w.save_len()},(_,i)=>w.save(i));
  const j=createJourney(w,{version:1,started:true,scene:0,actorX:249,machine},()=>{});
  return {j,art:await loadActor("mara")};
}
function onIronLip(s,marks,a) {
  return a.tool==="belay" && s.floorY>408 && marks.length===2
    && marks.every(p=>Math.abs(p.x-736)<12 && Math.abs(p.y-373)<8
      && Math.hypot(p.x-a.contactWorldX,p.y-a.contactY)>12);
}
export async function measureBelay(){
  const {j,art}=await actors(),c=document.createElement("canvas");c.width=960;c.height=540;
  const ctx=c.getContext("2d",{willReadFrequently:true}),marks=recorder(ctx,art),m={distance:0,moving:0,sitting:0};
  for(const [x,y] of [[325,406],[735,338]]){j.down(x,y,5);j.up(x,y);}
  let rungs=0,coil=0,hauling=0;
  for(let i=0;i<1100;i++){
    j.tick(1/60);const s=j.snapshot(),a=s.action;s.dt=1/60;advanceGait(m,s);
    if(!a || !["belay","haul-line"].includes(a.tool))continue;
    ctx.clearRect(0,0,960,540);marks.length=0;drawActor(ctx,s,m,art);
    if(onIronLip(s,marks,a))rungs++;
    if(a.tool==="haul-line" && marks.every(p=>Math.hypot(p.x-a.handWorldX,p.y-a.handY)<5))hauling++;
    ctx.clearRect(0,0,960,540);handling(ctx,a,0);
    if(a.tool==="belay" && pixels(ctx,a.beltWorldX,a.beltY)>3 && pixels(ctx,a.contactWorldX,a.contactY)>0)coil++;
  }
  return {rungs,coil,hauling};
}
