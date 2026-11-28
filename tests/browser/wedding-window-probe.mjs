import { loadShade } from "../../web/app/cast/shades/paper.js";
import { bridalWindow } from "../../web/app/cast/shades/bridal-window.js";
import { lead as leadOffset,windowX,windowY } from "../../web/app/circles/02-lust/wedding-window/gesture.js";

// Read the bay about its vertical lead and the sill registered to the plate.
const lead=windowX+leadOffset,sill=Math.round(windowY);
const left=lead-23,top=sill-49,width=55,height=56;
function canvas(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;return c;
}
function copy(photograph){
  const c=canvas(photograph.width,photograph.height);
  c.getContext("2d").drawImage(photograph,0,0);
  return c;
}
// Every comparison draws from a canvas copy of the photograph. Chrome
// resamples a decoded image and a canvas source differently, so mixing the
// two would mark the whole figure as changed, not only the removed corner.
function papers(photograph){
  const w=photograph.width,h=photograph.height,scale=w/1536;
  const whole=copy(photograph),noCorner=copy(photograph);
  // Remove only the pendant lace below both fingertips in the original.
  noCorner.getContext("2d").clearRect(1386*scale,849*scale,128*scale,116*scale);
  return {whole,noCorner,glass:canvas(w,h)};
}
function windowImage(room,art){
  const c=canvas(width,height),ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.translate(-left,-top);bridalWindow(ctx,room,()=>art);
  return ctx.getImageData(0,0,width,height).data;
}
function distance(a,b,i){
  const aa=a[i+3]/255,bb=b[i+3]/255;
  return Math.abs(a[i]*aa-b[i]*bb)+Math.abs(a[i+1]*aa-b[i+1]*bb)+Math.abs(a[i+2]*aa-b[i+2]*bb)
    +Math.abs(a[i+3]-b[i+3]);
}
function change(a,b,[x0,y0,x1,y1]){
  let n=0,w=0,sx=0,sy=0;
  for(let y=y0;y<y1;y++){
    for(let x=x0;x<x1;x++){
      const mass=distance(a,b,((y-top)*width+x-left)*4);
      if(mass>8){n++;w+=mass;sx+=(x+.5)*mass;sy+=(y+.5)*mass;}
    }
  }
  return {n,x:w?sx/w:0,y:w?sy/w:0};
}
export async function observeWindow(poses){
  const portrait=await loadShade("the-woman-at-the-window");
  if(!portrait)throw new Error("The painted woman is absent from her window");
  const sheets=papers(portrait),{noCorner,glass}=sheets;
  const whole=poses.map(p=>windowImage(p,sheets.whole));
  const hands=poses.map((p,i)=>{
    const trimmed=windowImage(p,noCorner);
    return {owner:change(whole[i],trimmed,[lead,sill-28,lead+27,sill+2]),
      pane:change(whole[i],trimmed,[lead-19,sill-28,lead,sill+2])};
  });
  const wiped=change(windowImage(poses[0],glass),windowImage(poses[1],glass),[lead-7,sill-22,lead,sill-7]).n;
  const clock=windowImage({...poses[1],time:poses[1].time+90,reducedMotion:false},sheets.whole);
  return {lead,hands,wiped,drift:change(whole[1],clock,[lead-19,sill-45,lead+27,sill+3]).n};
}
