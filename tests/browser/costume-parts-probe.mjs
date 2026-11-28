import { drawActor } from "../../web/app/cast/company/mara.js";
import { sheet } from "./stage-probe.mjs";

const dyes={face:"#f00",coat:"#0f0",sleeve:"#00f",other:"#000"};
const groups={head:"face",bare:"face",cap:"face",coat:"coat",tail:"coat",
  upper:"sleeve",hand:"sleeve",wrist:"sleeve","other-wrist":"sleeve"};

function identify(art,source,args){
  if(source===art.sheet){
    const entry=Object.entries(art.parts).find(([,p])=>p.box[0]===args[0]&&p.box[1]===args[1]);
    return entry?.[0];
  }
  return /silvio-(bare|cap|wrist|other-wrist)\.webp/u.exec(source.src??"")?.[1];
}
function mask(source,args,name){
  const tile=document.createElement("canvas");tile.width=64;tile.height=64;
  const c=tile.getContext("2d"),box=args.length===8?args.slice(0,4):[0,0,source.width,source.height];
  c.drawImage(source,...box,0,0,64,64);
  c.globalCompositeOperation="source-in";c.fillStyle=dyes[groups[name]??"other"];
  c.fillRect(0,0,64,64);
  return tile;
}
export function garmentGroups(art,state,motion){
  const c=sheet().getContext("2d"),labels=sheet().getContext("2d");
  const original=c.drawImage,tiles=new Map();
  c.drawImage=function(source,...args){
    const name=identify(art,source,args);
    if(name){
      if(!tiles.has(name))tiles.set(name,mask(source,args,name));
      labels.setTransform(this.getTransform());
      labels.drawImage(tiles.get(name),...args.slice(-4));
    }
    return original.call(this,source,...args);
  };
  drawActor(c,state,motion,art);
  return labels.getImageData(0,0,960,540).data;
}

const regions=["face","coat","sleeve"];
const empty=()=>({east:0,west:0,reversed:0,count:0});
const luminance=(image,i)=>.2126*image[i]+.7152*image[i+1]+.0722*image[i+2];

function collect(samples,group,i,slope,frames){
  if(Math.abs(slope)<7 || group<0)return;
  const [east,west,eastFlat,westFlat]=frames;
  const sign=Math.sign(slope),r=samples[regions[group]];
  const a=sign*(luminance(east,i)-luminance(eastFlat,i));
  const b=sign*(luminance(west,i)-luminance(westFlat,i));
  r.east+=a;r.west+=b;r.count++;
  if(a>.35 && b<-.35)r.reversed++;
}
export function readCostume(packed,groups,frames){
  const samples=Object.fromEntries(regions.map(key=>[key,empty()]));
  const [east,west,eastFlat,westFlat]=frames;
  let outside=0;
  for(let y=303;y<440;y++)for(let x=343;x<465;x++){
    const i=4*(y*960+x);
    if(packed[i+3]===0){
      outside=Math.max(outside,Math.abs(east[i]-eastFlat[i]),Math.abs(west[i]-westFlat[i]));
    }else if(packed[i+1]>205 && packed[i-3]>205 && packed[i+5]>205){
      const region=regions.findIndex((_,k)=>groups[i+k]>245);
      collect(samples,region,i,packed[i-4]-packed[i+4],frames);
    }
  }
  for(const r of Object.values(samples)){
    r.separation=Math.round(100*(r.east-r.west)/Math.max(1,r.count))/100;
    delete r.east;delete r.west;
  }
  return {outside,...samples};
}
