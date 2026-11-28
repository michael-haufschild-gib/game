import { decodePlate, platePath, galleryLights } from "../../web/app/scenery/plates/places.js";
import { rawToWorldY, paintedFoot, paintedWater } from "../../web/app/scenery/plates/registration.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { drawPlatePair } from "../../web/app/scenery/plates/registration-pair.js";
import { createGpuProof } from "./registration-gpu-probe.mjs";

function canvas(width,height) {
  const c = document.createElement("canvas");
  c.width = width; c.height = height;
  return c;
}

async function original(scene) {
  const photo = new Image();
  photo.src = new URL("../../web/assets/" + platePath(scene) + ".webp",import.meta.url);
  await photo.decode();
  return photo;
}

function rect(ctx, img, source, target) {
  const sx=img.width/960, sy=img.height/540;
  ctx.drawImage(img,source[0]*sx,source[1]*sy,source[2]*sx,source[3]*sy,...target);
}

function proofTile(sheet, scene, before, after) {
  const ctx = sheet.getContext("2d");
  const left = (scene % 4)*300, top = Math.floor(scene / 4)*111;
  const label = String(scene).padStart(2,"0") + "  " + platePath(scene).split("/").at(-1);
  ctx.fillStyle="#ded0b7"; ctx.font="13px Georgia"; ctx.fillText(label, left+3, top+16);
  const y0 = top+22;
  rect(ctx,before,[160,330,320,190],[left+3,y0,144,85.5]);
  rect(ctx,after,[480,330,320,190],[left+147,y0,144,85.5]);
  const markers = [[paintedFoot(scene,160),423,"#eac791"],[paintedWater(scene,160),465,"#76bac7"]];
  for (const [raw,world,color] of markers) {
    if (raw===null) continue;
    ctx.fillStyle=color;
    ctx.fillRect(left+3,y0+(raw-330)*.45,6,1);
    ctx.fillRect(left+285,y0+(world-330)*.45,6,1);
  }
}

function comparePixels(a,b) {
  let total = 0, top = 0, pixels = 0;
  for (let i=0;i<a.length;i+=4) {
    const error = (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;
    total += error; top = Math.max(top,error); pixels++;
  }
  return {mean:total/pixels,top};
}

function nativeSwatch(img, x, y) {
  const patch=canvas(16,16), scan=patch.getContext("2d",{willReadFrequently:true});
  rect(scan,img,[x-2,y-2,4,4],[0,0,16,16]);
  const bytes=scan.getImageData(0,0,16,16).data;
  const rgb=[0,0,0];
  for(let i=0;i<bytes.length;i+=4)for(let channel=0;channel<3;channel++)rgb[channel]+=bytes[i+channel]/256;
  return rgb;
}

function measureLamp(scene, raw, registered) {
  const [x,y] = galleryLights(scene);
  // Invert the measured mapping numerically, independently of the raster bands.
  let lo=0, hi=540;
  for(let n=0;n<18;n++) {
    const mid=(lo+hi)/2;
    if(rawToWorldY(scene,x,mid)<y)lo=mid;else hi=mid;
  }
  const a=nativeSwatch(raw,x,(lo+hi)/2), b=nativeSwatch(registered,x,y);
  return Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
}

function frontSurface() {
  const deck=canvas(960,540), output=canvas(960,540), paint=deck.getContext("2d");
  paint.fillStyle="#e2d29e";paint.fillRect(0,0,960,540);
  const renderer=canvasRenderer(output,deck,{plane:canvas(960,540),flies:canvas(1024,576),upstage:{active:false}});
  const read=canvas(1,30).getContext("2d",{willReadFrequently:true});
  const view={center:480,w:960,h:540,y:0}, state={water:0,time:0,locations:[]};
  const setting={index:0,plates:[deck,deck]};
  function wetPixels(crest) {
    renderer.draw(view,{...state,surface:new Float32Array(128).fill(crest)},setting);
    read.drawImage(output,600,445,1,30,0,0,1,30);
    const samples=read.getImageData(0,0,1,30).data;
    return 445+Array.from({length:30},(_,i)=>samples[i*4]).findIndex(red=>red<190);
  }
  const edges=[wetPixels(0),wetPixels(4)];
  renderer.close();
  return edges;
}

export async function examineRegistration() {
  const gpu=await createGpuProof(), draw=drawPlatePair(canvas);
  const crop=canvas(128,108), ink=crop.getContext("2d",{willReadFrequently:true});
  const sheet=canvas(1200,1776), paper=sheet.getContext("2d");
  paper.fillStyle="#211c19";paper.fillRect(0,0,sheet.width,sheet.height);
  const joins=[],lamps=[];
  let near=await decodePlate(platePath(0));
  try {
    for(let scene=0;scene<64;scene++) {
      const raw=await original(scene);
      proofTile(sheet,scene,raw,near);
      lamps.push(measureLamp(scene,raw,near));
      if(scene===63)break;
      const far=await decodePlate(platePath(scene+1));
      ink.setTransform(1,0,0,1,0,-395);draw(ink,[near,far],-896);
      const frame=ink.getImageData(0,0,128,108).data;
      const diff=comparePixels(frame,await gpu.sample([near,far]));
      joins.push(diff);near=far;
    }
  } finally {gpu.close();}
  return {joins,lamps,edges:frontSurface(),proof:sheet.toDataURL("image/webp",.86)};
}
