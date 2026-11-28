import { paintRecordingWalks } from "../../web/app/circles/02-lust/promptwalk/paint.js";
function image(s){
  const sheet=document.createElement("canvas");sheet.width=960;sheet.height=540;
  const c=sheet.getContext("2d",{willReadFrequently:true});
  paintRecordingWalks(c,{started:true,scene:9,time:0,reducedMotion:true,promptwalk:s});
  return c.getImageData(0,0,960,540).data;
}
function changed(first,second,x,y,w,h){
  let n=0;
  for(let row=y;row<y+h;row++){
    for(let col=x;col<x+w;col++){
      const i=(row*960+col)*4;
      if(Math.abs(first[i]-second[i])+Math.abs(first[i+1]-second[i+1])>23)n++;
    }
  }
  return n;
}
export function comparePrints([empty,full]){
  const dry=image(empty),marked=image(full);
  return {upper:changed(dry,marked,889,384,26,7),firstNib:changed(dry,marked,889,392,9,11),
    secondNib:changed(dry,marked,905,392,9,11)};
}
