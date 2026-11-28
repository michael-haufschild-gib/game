import { paintAssayer } from "../../web/app/circles/04-greed/assayer/paint.js";
import { dresser } from "../../web/app/circles/04-greed/assayer/actor.js";

function delta(a,b,x,y,w,h){
  let moved=0;
  for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++){
    const i=(v*960+u)*4;
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+3]-b[i+3])>32)moved++;
  }
  return moved;
}
export async function physicalSigns(rooms){
  if(!await dresser())throw Error("Lisetta's registered head and apron did not decode");
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  const [dry,brass,both,offered,read]=rooms.map(room=>{
    c.clearRect(0,0,960,540);paintAssayer(c,room);return c.getImageData(0,0,960,540).data;
  });
  return {west:delta(dry,brass,445,320,24,26),quiet:delta(dry,brass,550,318,25,84),
    east:delta(brass,both,550,319,25,85),arm:delta(brass,both,514,239,23,44),
    loop:delta(offered,read,470,262,24,20),slip:delta(offered,read,489,320,31,23)};
}
