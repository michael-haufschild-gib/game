import { drawChairCourt } from "../../web/app/circles/06-heresy/chairlight/paint.js";
function raster(room){
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  drawChairCourt(c,{...room,started:true,reducedMotion:true,time:0});
  return c.getImageData(0,0,960,540).data;
}
function changes(a,b,[x,y,w,h]){
  let total=0;
  for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++){
    const j=(row*960+col)*4;
    if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>16)total++;
  }
  return total;
}
export function chairPaint(rooms){
  const [upper,lower,empty,clerk]=rooms.map(raster);
  return {opening:changes(upper,lower,[522,421,35,21]),realHand:changes(upper,lower,[642,382,16,12]),
    risingOak:changes(upper,empty,[575,304,15,84]),newOccupant:changes(empty,clerk,[501,331,62,92])};
}
