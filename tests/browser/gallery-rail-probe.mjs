import { getDevice } from "../../web/app/engine/gpu/device.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { rawToWorldY,worldToRawY } from "../../web/app/scenery/plates/registration.js";
import { castSheet,loadShade } from "../../web/app/cast/shades/paper.js";
import { chorister } from "../../web/app/cast/shades/choristers.js";
import { drawShades,gallery } from "../../web/app/cast/shades/tableaux.js";
import { rig,sheet } from "./stage-probe.mjs";

// Rectangles sit inside the original mouldings, and in the open air touching
// them. Coordinates come from the photographed stage before its deck is fitted.
const patches=[
  {fascia:[539,222.8,13,5.2],pier:[716,116,11.5,17],open:[733,115,13,16]},
  {handrail:[431,111.4,12,1.8],between:[431,115,11,8],upright:[443.2,116,1.6,12]},
];
function pigment(c,image,dye){
  c.clearRect(0,0,960,540);c.drawImage(image,0,0);
  c.globalCompositeOperation="source-atop";c.fillStyle=dye;c.fillRect(0,0,960,540);
  c.globalCompositeOperation="source-over";
}
function paper(room,people,clipped){
  const canvas=sheet(),c=canvas.getContext("2d");
  if(clipped){drawShades(c,room,people);return canvas;}
  for(const p of people){
    c.save();c.translate(p.x,rawToWorldY(room.scene,p.x,p.y));c.scale(p.facing,1);
    chorister(c,castSheet("gallery"),p,room);c.restore();
  }
  return canvas;
}
function energy(a,b,scene,rect){
  const [x,y,w,h]=rect;
  let signal=0;
  for(let i=Math.ceil(x);i<x+w;i++){
    const upper=Math.floor(rawToWorldY(scene,i,y)),lower=Math.ceil(rawToWorldY(scene,i,y+h));
    for(let j=upper;j<=lower;j++){
      const source=worldToRawY(scene,i,j+.5);
      if(source<y || source>y+h)continue;
      const k=4*(j*960+i);signal+=Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]);
    }
  }
  return Math.round(signal);
}
async function read(frame,room,stock){
  const film=sheet(),c=film.getContext("2d"),left=room.origin+480;
  const take=async dye=>{pigment(c,stock,dye);frame.setRear(film);return frame.paint(room,left);};
  const first=await take("#bc5340"),next=await take("#527da9");
  return Object.fromEntries(Object.entries(patches[room.scene]).map(([k,rect])=>[k,energy(first,next,room.scene,rect)]));
}
async function balcony(device,room){
  const wall=sheet(),c=wall.getContext("2d");
  c.drawImage(await decodePlate(platePath(room.scene)),0,0,960,540);
  const frame=await rig(device,{wall,cast:sheet()});
  const people=gallery(room,room.origin).filter(p=>room.scene===1?p.role==="ear":p.role==="shield"||p.role==="knee");
  try{
    const bare=await read(frame,room,paper(room,people,false));
    return {bare,registered:await read(frame,room,paper(room,people,true))};
  }finally{frame.close();}
}
export async function surveyRails(samples){
  const art=await loadShade("gallery");
  if(!art)throw Error("The gallery chorus sheet failed to open");
  const device=await getDevice(),result=[];
  try{
    for(const sample of samples){
      const room={...sample,time:0,started:true,reducedMotion:true,hasUpstage:true,surfaceField:new Float32Array(24*128)};
      result.push(await balcony(device,room));
    }
    return result;
  }finally{device.destroy();}
}
