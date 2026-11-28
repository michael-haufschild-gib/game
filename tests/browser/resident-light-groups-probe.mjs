import { drawPuppet } from "../../web/app/cast/company/puppet.js";
import { actors } from "../../web/app/cast/company/resident-paper.js";
import { sleevePieces } from "../../web/app/cast/company/working-sleeves.js";
import { shoePieces } from "../../web/app/cast/company/working-shoes.js";
import { dyeFor } from "../../web/app/cast/company/wardrobe-joints.js";
import { sheet } from "./stage-probe.mjs";

const keys=["head","coat","upper","lower","palm","thigh","stocking","shoe"];
const rgb=key=>"rgb("+((keys.indexOf(key)+1)*26)+",0,0)";
function family(source,args,person){
  const path=source.src??"",[sx,sy]=args;
  if(path.includes("-cutouts.webp")){
    const [,head]=actors[person];
    return sx===head[0]&&sy===head[1]?"head":"coat";
  }
  const boot=path.endsWith("/working-shoes.webp");
  const rows=(boot?shoePieces:sleevePieces)[dyeFor(person)],ratio=source.width/1536;
  const id=rows.findIndex(([x,y])=>Math.abs(x*ratio-sx)<.1&&Math.abs(y*ratio-sy)<.1);
  return id<0?null:keys[(boot?5:2)+id];
}
function pigment(source,src,key){
  const image=document.createElement("canvas");image.width=64;image.height=64;
  const q=image.getContext("2d");q.drawImage(source,...src,0,0,64,64);
  q.globalCompositeOperation="source-in";q.fillStyle=rgb(key);q.fillRect(0,0,64,64);
  return image;
}
export function colours(cast){
  const c=sheet().getContext("2d"),tag=sheet().getContext("2d"),cache=new Map();
  const draw=c.drawImage;
  let person;
  c.drawImage=function(source,...args){
    const key=family(source,args,person);
    if(key){
      const src=args.slice(0,4),id=[person,key,...src].join("/");
      if(!cache.has(id))cache.set(id,pigment(source,src,key));
      tag.setTransform(this.getTransform());tag.drawImage(cache.get(id),...args.slice(-4));
    }
    return draw.call(this,source,...args);
  };
  for(const p of cast){person=p.name;drawPuppet(c,p.name,p.actor);}
  return tag.getImageData(0,0,960,540).data;
}
const pixel=(img,k)=>.2126*img[k]+.7152*img[k+1]+.0722*img[k+2];
function witness(stats,ink,k,frames){
  const slope=ink[k-4]-ink[k+4];
  if(Math.abs(slope)<4)return;
  const [east,west,flatE,flatW]=frames;
  const a=pixel(east,k)-pixel(flatE,k),b=pixel(west,k)-pixel(flatW,k);
  stats.coverage++;
  if(a*b<-.08)stats.reversed++;
  stats.signal+=Math.abs(a-b);
}
export function readings(pixels,labels,cast,frames){
  return cast.map(({name,actor})=>{
    const readings=Object.fromEntries(keys.map(k=>[k,{coverage:0,reversed:0,signal:0}]));
    let outside=0;
    for(let y=actor.y-103;y<=actor.y+5;y++)for(let x=actor.x-32;x<actor.x+32;x++){
      const k=4*(y*960+x),key=keys[Math.round(labels[k]/26)-1];
      if(pixels[k+3]===0)outside=Math.max(outside,Math.abs(frames[0][k]-frames[2][k]));
      if(key&&pixels[k+1]>140&&labels[k+3]>180)witness(readings[key],pixels,k,frames);
    }
    return {name,outside,parts:readings};
  });
}
