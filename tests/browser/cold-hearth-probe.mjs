import { decodePlate,platePath,sceneryLibrary } from "../../web/app/scenery/plates/places.js";
import { withColdHearth } from "../../web/app/circles/09-treachery/frost-kitchen/hearth.js";

function sample(image) {
  const c=document.createElement("canvas");c.width=960;c.height=540;
  const ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0,960,540);
  return ctx.getImageData(0,0,960,540).data;
}

function outsideInserts(x,y) {
  const kitchen=x>=94 && x<=253 && y>=202 && y<=320;
  const foot=x>=62 && x<=268 && y>=420;
  return !kitchen && !foot;
}
function onShelf(x,y) {return x>=194 && x<226 && y>253 && y<296;}
function samePaper(a,b) {
  let changed=0,outside=0,line=0,normal=0,cold=0;
  for(let y=0;y<540;y++)for(let x=0;x<960;x++){
    const i=4*(y*960+x);
    const error=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])));
    if(error>2){
      changed++;
      outside+=Number(outsideInserts(x,y));
    }
    // Horizontal shelves and the plates against their back. Use horizontal
    // neighbours so the strong vertical edge of the outer jamb is excluded.
    if(onShelf(x,y)){
      const warm=a[i+5]-a[i+1],grey=b[i+5]-b[i+1];
      line+=warm*grey;normal+=warm*warm;cold+=grey*grey;
    }
  }
  return {changed,outside,shelves:line/Math.sqrt(normal*cold)};
}

export async function kitchenPaperProof() {
  const warm=await decodePlate(platePath(56));
  const cold=withColdHearth(warm,true);
  const neighbour=await decodePlate(platePath(57));
  const stock=sceneryLibrary(warm,64,56);
  const left=stock.pair(56*960,375,true).plates;
  const right=stock.pair(55*960+918,375,true).plates;
  return {...samePaper(sample(warm),sample(cold)),warm:withColdHearth(warm,false)===warm,
    cached:cold===withColdHearth(warm,true),neighbour:neighbour===withColdHearth(neighbour,true),
    west:right[1]===cold,east:left[0]===cold};
}

export async function photograph(png) {
  const bytes=Uint8Array.from(atob(png),c=>c.charCodeAt(0));
  const photo=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
  const c=document.createElement("canvas");c.width=photo.width;c.height=photo.height;
  const ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(photo,0,0);photo.close();
  const ink=ctx.getImageData(0,0,c.width,c.height).data;
  let warm=0,light=0;
  for(let i=0;i<ink.length;i+=4){warm+=ink[i]-ink[i+2];light+=ink[i+1];}
  return {warm:warm*4/ink.length,light:light*4/ink.length,width:c.width,height:c.height};
}

export function foyerExposure(canvas){
  const house=document.getElementById("theatre"),projector=document.getElementById("projection");
  const box=canvas.getBoundingClientRect(),picture=canvas.parentElement.getBoundingClientRect();
  const width=canvas.width,height=canvas.height,scale=Math.max(box.width/width,box.height/height);
  const sx=scale*width/960,sy=scale*height/540;
  const x=box.left+(box.width-width*scale)/2,y=box.top+(box.height-height*scale)/2;
  const left=Math.ceil(x+153*sx),top=Math.ceil(y+269*sy);
  const right=Math.floor(x+179*sx),bottom=Math.floor(y+278*sy);
  const screen={left:Math.max(0,picture.left),top:Math.max(0,picture.top),
    right:Math.min(document.documentElement.clientWidth,picture.right),bottom:Math.min(document.documentElement.clientHeight,picture.bottom)};
  return {arrived:document.documentElement.dataset.arrival,started:house.dataset.started,ready:house.hasAttribute("data-ready"),
    projected:projector.childElementCount,fit:getComputedStyle(canvas).objectFit,screen,left,top,right,bottom,
    clip:{x:left+scrollX,y:top+scrollY,width:right-left,height:bottom-top}};
}
