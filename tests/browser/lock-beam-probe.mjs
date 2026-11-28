import { lightsInView } from "../../web/lamplight/incident.js";
import { worldOrigin } from "../../web/engine/relief.js";
import { backlight } from "../../web/lamplight/canvas.js";
import { sheet } from "./stage-probe.mjs";

function red(ink,x,y){
  let sum=0;
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)sum+=ink[4*(960*(y+dy)+x+dx)];
  return sum/49;
}
function change(bare,lit,x,y){
  return red(lit,Math.round(x),Math.round(y))-red(bare,Math.round(x),Math.round(y));
}
function spill(dark,lit,s){
  const [x,y]=s.lamp,dy=108,dx=dy*s.shape[2];
  return [change(dark,lit,x+dx,y+dy),change(dark,lit,x-dx,y+dy)];
}

export async function lockBeam(stage,field,wall){
  const origin=32*960,center=origin+480;
  const room={scene:32,origin,water:0,surfaceField:field,reducedMotion:true};
  const source=lightsInView(room,origin)[0];
  const bare=await stage.paint(room,center,ink=>ink[worldOrigin+1]=0);
  const beam=await stage.paint(room,center,ink=>ink[worldOrigin+1]=1);
  const paper=sheet({willReadFrequently:true}),c=paper.getContext("2d");
  c.drawImage(wall,0,0);
  const before=c.getImageData(0,0,960,540).data;
  backlight()(c,sheet(),[source]);
  const after=c.getImageData(0,0,960,540).data;
  return {gpu:spill(bare,beam,source),canvas:spill(before,after,source)};
}
