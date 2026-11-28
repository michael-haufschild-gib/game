import { holdingSheet } from "../../web/app/circles/02-lust/windwalk/bice.js";
import { weddingHorns } from "../../web/app/circles/02-lust/apparatus/wedding-horns.js";
import { bridalWindow } from "../../web/app/cast/shades/bridal-window.js";
import { loadShade } from "../../web/app/cast/shades/paper.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";

function image(room){
  const sheet=document.createElement("canvas");sheet.width=960;sheet.height=540;
  const ctx=sheet.getContext("2d",{willReadFrequently:true});
  const bice=room.windwalk.company[2];
  holdingSheet(ctx,room,bice,room.props.find(p=>p.kind===1603));
  weddingHorns(ctx,room);
  bridalWindow(ctx,room);
  return ctx.getImageData(0,0,960,540).data;
}
function difference(a,b,[x,y,w,h]){
  let pixels=0;
  for(let row=y;row<y+h;row++){
    for(let col=x;col<x+w;col++){
      const i=(row*960+col)*4;
      if(Math.abs(a[i]-b[i])+Math.abs(a[i+3]-b[i+3])>64)pixels++;
    }
  }
  return pixels;
}
export async function compareWedding([tight,slack,aligned,lashed]){
  const originals=await Promise.all([loadShade("the-woman-at-the-window"),loadPropPicture("bronze-horns")]);
  if(!originals.every(Boolean))throw new Error("Missing bride or bronze horns in the operating bay");
  const [a,b,c,d]=[tight,slack,aligned,lashed].map(image);
  const y=Math.floor(tight.windwalk.company[2].y);
  return {standingPart:difference(a,b,[192,298,17,32]),wrist:difference(a,b,[260,y-39,15,12]),
    eyeTravel:difference(b,c,[510,327,26,91]),turnOnHorn:difference(c,d,[507,335,34,24]),
    raisedHand:difference(b,c,[699,192,26,34]),returnedHand:difference(b,c,[684,190,19,34])};
}
