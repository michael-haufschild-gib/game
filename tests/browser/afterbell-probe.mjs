import { gauzeKeeper,windingGear } from "../../web/app/circles/02-lust/apparatus/drum-iron.js";

function ink(r){
  const canvas=document.createElement("canvas");
  canvas.width=720;canvas.height=400;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  windingGear(c,r);gauzeKeeper(c,r,r.props[5]);
  return c;
}
function covered(c,rect){
  const {data}=c.getImageData(...rect);
  let count=0;
  for(let i=3;i<data.length;i+=4)if(data[i]>127)count++;
  return count;
}
export function readDrive(rooms){
  const boxes={crossing:[533,321,6,6],dog:[687,368,5,5],openEye:[666,370,5,8]};
  return rooms.map(room=>{
    const c=ink(room);
    return Object.fromEntries(Object.entries(boxes).map(([key,rect])=>[key,covered(c,rect)]));
  });
}
