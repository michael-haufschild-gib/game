import { fruitSeller } from "./fruit-seller.js";
import { jamb } from "./opening.js";

function spout(ctx,s,t){
  const h=(1-Math.cos(s.angle))*.5;
  if(h<.002)return;
  const stop=s.yard[12],start=625;
  // Each bead leaves the brass lip at the same head. The first surface
  // encountered is the lip of whichever cup she holds under the stream.
  const v=34*Math.sqrt(h),g=415,period=.125/Math.max(.22,Math.sqrt(h));
  const fall=(-v+Math.sqrt(v*v+2*g*(stop-start)))/g;
  ctx.strokeStyle="#b8c8c5";ctx.lineWidth=1.7;
  for(let age=t%period;age<fall;age+=period){
    const x=307.8+Math.min(2,age*5),y=start+v*age+.5*g*age*age;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.2,Math.min(stop,y+(v+g*age)*.023));ctx.stroke();
  }
  if(stop<700)return;
  ctx.strokeStyle="rgba(179,191,181,.57)";ctx.lineWidth=.9;
  for(let i=0;i<2;i++){
    const age=(t*.96+i*.5)%1;
    ctx.beginPath();ctx.ellipse(309,704,1+12*age,.8+1.7*age,0,0,2*Math.PI);ctx.stroke();
  }
}

const box=[281,545,217,305];
let work;
export function yardPrint(s,time){
  if(!work){
    const canvas=document.createElement("canvas");canvas.width=box[2];canvas.height=box[3];
    work=canvas.getContext("2d");
  }
  work.setTransform(1,0,0,1,-box[0],-box[1]);work.clearRect(...box);
  spout(work,s,time);fruitSeller(work,s.yard);
  return work.canvas;
}
export function courtyard(ctx,image){
  if(!image)return;
  const x=jamb.width/1536,y=jamb.height/1024;
  ctx.drawImage(image,jamb.left+box[0]*x,jamb.top+box[1]*y,box[2]*x,box[3]*y);
}
