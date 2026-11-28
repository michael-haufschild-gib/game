import { getDevice } from "../../web/app/engine/gpu/device.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { rig,sheet } from "./stage-probe.mjs";
import { atPaintedMouth } from "./breath-sample-probe.mjs";

const origin=56*960,center=origin+480;
const view={center,w:960,h:540,y:0};
function measure(cold,clear,mist){
  let changed=0,loose=0,gain=0;
  for(let y=280;y<370;y++)for(let x=68;x<265;x++){
    const i=(960*y+x)*4,delta=cold[i+2]-clear[i+2];
    if(Math.abs(delta)<2)continue;
    const within=mist.some(p=>((x+.5+origin-p.x)/(p.radius*1.44+1.5))**2+((y+.5-p.y)/(p.radius+1.5))**2<=1);
    if(!within)loose++;
    changed++;gain+=delta;
  }
  return {changed,loose,gain};
}

function software(sheetArt,cast,state,settings,mist){
  const canvas=sheet({willReadFrequently:true});
  const painter=canvasRenderer(canvas,sheetArt,{plane:cast,flies:cast,upstage:{active:false}});
  const photo=puffs=>{
    painter.draw(view,{...state,mist:puffs},settings);
    return canvas.getContext("2d").getImageData(0,0,960,540).data;
  };
  try{return measure(photo(mist),photo([]),mist);}finally{painter.close();}
}

export async function coldOptics(destination){
  const mist=await atPaintedMouth(destination);
  const wall=await decodePlate(platePath(56)),cast=sheet();
  const room={scene:56,origin,practicals:[]},state={...room,locations:[room],water:0,time:0,
    dt:0,reducedMotion:false,surface:new Float32Array(128),surfaceField:new Float32Array(128*24)};
  const settings={index:56,plates:[wall,wall],daylight:[0,0]};
  const canvas=software(wall,cast,state,settings,mist);
  const device=await getDevice();
  let stage;
  try{
    stage=await rig(device,{wall,cast});
    const clear=await stage.paint(state,center);
    const cloud=await stage.paint({...state,mist},center);
    return {gpu:measure(cloud,clear,mist),canvas,
      youngest:mist.at(-1).x-destination,oldest:mist[0].x-destination,count:mist.length};
  }finally{stage?.close();device?.destroy();}
}
