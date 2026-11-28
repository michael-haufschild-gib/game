import { styxFigures } from "../../web/app/circles/05-wrath/styx/figures.js";
import { styxPaper } from "../../web/app/circles/05-wrath/styx/paper.js";

function read(c,r){
  c.clearRect(0,0,960,540);
  styxFigures(c,r);
  return c.getImageData(0,0,960,540).data;
}
function changed(a,b,[left,top,right,bottom]){
  let count=0;
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    const i=(x+y*960)*4;
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])>24)count++;
  }
  return count;
}
export async function readFigures([dry,wet,word,stitch]){
  for(let i=0;i<250&&!styxPaper("two-mouths");i++)await new Promise(done=>requestAnimationFrame(done));
  if(!styxPaper("two-mouths"))throw new Error("The two profiles never decoded");
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  const [a,b,v,w]=[dry,wet,word,stitch].map(r=>read(c,{...r,time:1.37}));
  return {lips:changed(a,b,[438,380,489,410]),fingers:changed(a,b,[448,394,487,410]),
    dock:changed(a,b,[515,340,542,380]),arch:changed(v,w,[723,363,801,416]),
    gauge:changed(v,w,[620,332,667,386])};
}
