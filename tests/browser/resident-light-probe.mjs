import { getDevice } from "../../web/app/engine/gpu/device.js";
import { lightsInView } from "../../web/app/lighting/incident.js";
import { performerPlane } from "../../web/app/engine/performers.js";
import { cast,drawPuppet } from "../../web/app/cast/company/puppet.js";
import { dressResidents } from "../../web/app/cast/company/resident-paper.js";
import { dressShoes } from "../../web/app/cast/company/working-shoes.js";
import { residentRoles } from "../../web/app/lighting/relighting/resident-cells.js";
import { warmResidents } from "../../web/app/lighting/relighting/residents.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";
import { lampAt } from "./costume-light-probe.mjs";
import { retainCanvasAlbedo } from "./costume-matte-probe.mjs";
import { colours,readings } from "./resident-light-groups-probe.mjs";
import { reliefLandmarks } from "./resident-light-registration-probe.mjs";

const origin=960,center=1440;
// Read through one CPU-side copy so the sheets being measured stay on the GPU.
const reader=sheet({willReadFrequently:true}).getContext("2d",{willReadFrequently:true});
const photo=canvas=>{
  reader.clearRect(0,0,960,540);reader.drawImage(canvas,0,0);
  return reader.getImageData(0,0,960,540).data;
};
function bunch(names,sequence){
  return names.map((name,i)=>{
    const facing=(sequence+i)%2?-1:1,p=cast(334+i%3*70,318+Math.floor(i/3)*112,1.3,facing);
    Object.assign(p,{dip:i%2?11:0,lean:i%2?-2:0,head:facing*.12,soles:[[-12,-2],[9,0]],hand:[23,-36],far:[-15,-28]});
    return {name,actor:p};
  });
}
function hang(stage,plane,people,active,lights){
  const c=stage.getContext("2d");c.clearRect(0,0,960,540);
  plane.begin(active,lights);
  for(const {name,actor} of people)drawPuppet(c,name,actor);
}
function alpha(a,b){
  let diff=0;
  for(let i=3;i<a.length;i+=4)diff=Math.max(diff,Math.abs(a[i]-b[i]));
  return diff;
}
function flat(mask){
  const result=sheet(),c=result.getContext("2d");
  c.drawImage(mask,0,0);c.globalCompositeOperation="source-in";c.fillStyle="#000";c.fillRect(0,0,960,540);
  return result;
}
async function pairs(stage,mask,states){
  stage.setPeople(mask);
  return [await stage.paint(states[0],center),await stage.paint(states[1],center)];
}
async function run({media,plane,stage,states},people){
  const surface=media.cast,labels=colours(people);
  hang(surface,plane,people,true,null);
  const ink=photo(plane.image),original=photo(surface);
  const prints=await pairs(stage,plane.image,states),blanks=await pairs(stage,flat(plane.image),states);
  const gpu=readings(ink,labels,people,[...prints,...blanks]);
  const matte=states.map(s=>{
    const plain=retainCanvasAlbedo(surface,()=>hang(surface,plane,people,false,lightsInView(s,origin)));
    const tinted=photo(surface);
    return {plain,tinted,alpha:alpha(plain,tinted)};
  });
  const canvas=readings(ink,labels,people,[...matte.map(p=>p.tinted),...matte.map(p=>p.plain)]);
  return {gpu,canvas,edge:Math.max(alpha(original,ink),...matte.map(p=>p.alpha))};
}
export async function residentOptics(saves){
  if(!await dressResidents()||!await dressShoes()||!await warmResidents())throw Error("The full wardrobe did not decode");
  const west=await lampAt(saves[0]),east=await lampAt(saves[1]),{field}=await waterState();
  const device=await getDevice(),media={wall:sheet(),cast:sheet()};
  const c=media.wall.getContext("2d");c.fillStyle="#8a8073";c.fillRect(0,0,960,540);
  const stage=await rig(device,media);
  const plane=performerPlane(media.cast.getContext("2d"));
  const states=[east,west].map(lamp=>({scene:1,origin,cameraX:center,practicals:[lamp],time:0,
    reducedMotion:true,water:0,surfaceField:field,renderer:"WebGPU"}));
  try{
    const samples=[];
    for(let i=0;i<residentRoles.length;i+=6)samples.push(await run({media,plane,stage,states},bunch(residentRoles.slice(i,i+6),i)));
    return {east:east[0],west:west[0],samples,features:reliefLandmarks()};
  }finally{stage.close();device.destroy();}
}
