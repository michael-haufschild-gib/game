import { drawRoofSeam } from "../../web/app/circles/02-lust/roofseam/paint.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { houseURL } from "../../web/app/boot/paths.js";
import { printedRoofCompany } from "./roof-company-probe.mjs";
const edge=14*960;
function project(s,floors){
  const c=document.createElement("canvas");c.width=325;c.height=210;
  const ctx=c.getContext("2d",{willReadFrequently:true}),sources=[];
  s.sill=x=>{
    const k=Math.max(0,Math.min(floors.length-1,x+160)),i=Math.floor(k);
    return floors[i]+(floors[Math.ceil(k)]-floors[i])*(k-i);
  };
  for(const scene of [13,14]){
    const origin=scene*960,room={scene,origin,roofseam:s,reducedMotion:true};
    collectWicks(ctx,room,edge-160);
    ctx.save();ctx.translate(origin-edge+160,-235);drawRoofSeam(ctx,room);ctx.restore();
    sources.push(...room.practicals.map(w=>[w[0]+origin-edge,w[1]+235]));finishWicks(ctx);
  }
  return {ctx,sources};
}
function difference(a,b,x,y,w,h){
  const before=a.getImageData(x+160,y-235,w,h).data,after=b.getImageData(x+160,y-235,w,h).data;
  let count=0;
  for(let i=0;i<after.length;i+=4){
    const delta=[0,1,2,3].reduce((sum,ch)=>sum+Math.abs(before[i+ch]-after[i+ch]),0);
    if(delta>30)count++;
  }
  return count;
}
export async function shoulderAndHearth({waiting,warm,floors}){
  const atlas=new Image();atlas.src=houseURL("assets/props/roof-company.webp");await atlas.decode();
  project(waiting,floors);
  // Both independently pivoting heads use one decoded costume mount.
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  const first=project(waiting,floors),other=project(warm,floors);
  const dress=await printedRoofCompany(waiting,warm,floors);
  return {west:difference(first.ctx,other.ctx,-64,291,55,94),dress,
    east:difference(first.ctx,other.ctx,65,363,35,28),cold:first.sources,lit:other.sources};
}
