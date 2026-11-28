import { loadShade } from "../../web/shades/paper.js";
import { bridalWindow } from "../../web/shades/bridal-window.js";

const left=680,top=174,width=55,height=56,lead=703;
function canvas(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;return c;
}
function papers(photograph){
  const w=photograph.width,h=photograph.height,scale=w/1536;
  const noCorner=canvas(w,h),ctx=noCorner.getContext("2d");
  ctx.drawImage(photograph,0,0);
  // Remove only the pendant lace below both fingertips in the original.
  ctx.clearRect(1386*scale,849*scale,128*scale,116*scale);
  return {noCorner,glass:canvas(w,h)};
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
  const {noCorner,glass}=papers(portrait);
  const whole=poses.map(p=>windowImage(p,portrait));
  const hands=poses.map((p,i)=>{
    const trimmed=windowImage(p,noCorner);
    return {owner:change(whole[i],trimmed,[lead,195,730,225]),pane:change(whole[i],trimmed,[684,195,lead,225])};
  });
  const wiped=change(windowImage(poses[0],glass),windowImage(poses[1],glass),[696,201,lead,216]).n;
  const clock=windowImage({...poses[1],time:poses[1].time+90,reducedMotion:false},portrait);
  return {hands,wiped,drift:change(whole[1],clock,[684,178,730,226]).n};
}
