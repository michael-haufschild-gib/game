import { getDevice } from "../../web/app/engine/gpu/device.js";
import { GasField } from "../../web/app/effects/hearth/field.js";
import { firelightSheet } from "../../web/app/effects/hearth/light-sheet.js";
import { loadMouthMaterials } from "../../web/app/effects/hearth/materials.js";
import { mouthFor } from "../../web/app/effects/hearth/mouths.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";

function environment(day){
  return (values,block)=>{
    values.set([0,0,day,day],block.offset("material"));
    values[block.offset("origin")+1]=0;
  };
}
function readings(a,b,box){
  let brightest=0,at=[0,0],total=0;
  for(let y=box[1];y<box[1]+box[3];y++)for(let x=box[0];x<box[0]+box[2];x++){
    const i=4*(y*960+x);
    const delta=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    if(delta>18)total++;
    if(delta>brightest){brightest=delta;at=[x,y];}
  }
  return {brightest,at,total};
}
function blackStock(){
  const wall=sheet(),cast=sheet(),ink=wall.getContext("2d");
  ink.fillStyle="black";ink.fillRect(0,0,960,540);
  return {wall,cast};
}
export async function uncloakedFire(){
  await loadMouthMaterials();
  const scene=14,origin=scene*960,center=origin+480,m=mouthFor(scene);
  const {w,field}=await waterState(),fire=new GasField(w,m.slot,.93,-.08),film=firelightSheet();
  const room={scene,origin,firebox:fire.heat,fireboxGas:fire.image()};
  const state={scene,origin,locations:[room],surfaceField:field,reducedMotion:true,water:0,time:0};
  film.paint(state,{center});
  const device=await getDevice(),media=blackStock(),stage=await rig(device,{...media,firelight:film.image});
  try{
    const empty=await stage.paint({...state,firePrints:[]},center,environment(0));
    const night=await stage.paint(state,center,environment(0));
    const noon=await stage.paint(state,center,environment(1));
    const box=[Math.ceil(m.x),Math.ceil(m.y),Math.floor(m.width),Math.floor(m.height)];
    const open=readings(night,empty,box),[x,y]=open.at;
    const c=media.cast.getContext("2d");c.fillStyle="#000";c.fillRect(x-6,y-6,13,13);
    const shield=await stage.paint(state,center,environment(0));
    return {open,climate:readings(noon,night,box),covered:readings(shield,empty,[x-3,y-3,7,7]),
      around:readings(shield,empty,box)};
  }finally{stage.close();device.destroy();}
}
