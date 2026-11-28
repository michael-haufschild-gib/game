import { bronze,swingBell } from "../../web/app/game/compose/bronze.js";
import { bellPosition } from "../../web/app/game/compose/bell.js";
import { HouseCall } from "../../web/app/game/journey/house-call.js";
import { getDevice } from "../../web/app/engine/gpu/device.js";
import { difference,rig,sheet,waterState } from "./stage-probe.mjs";
import { count } from "./shades-probe.mjs";

const {x,y}=bellPosition;
async function shell(){
  const pic=new Image();pic.src=new URL("../../web/assets/props/bell.webp",import.meta.url);
  await pic.decode();return bronze(pic);
}
function hang(layer,cast,turn){
  const c=layer.getContext("2d");
  c.clearRect(0,0,960,540);c.save();c.translate(x,y);
  swingBell(c,cast,turn?.shell??0,turn?.tongue??0);c.restore();
}
function gleam(raw,flat){
  let sum=0,horizon=0,n=0;
  for(let v=162;v<238;v++)for(let u=646;u<753;u++){
    const i=(v*960+u)*4,r=raw[i]-flat[i];
    if(r>10){sum+=r;horizon+=u*r;n++;}
  }
  return {x:horizon/sum,pixels:n};
}
async function light(stage,state){
  const raw=await stage.paint(state);
  const flat=await stage.paint(state,480,(data,block)=>data.fill(0,block.offset("bellPose"),block.offset("bellPose")+4));
  return {...gleam(raw,flat),wall:difference(raw,flat,551,151,611,218),
    clapper:count(raw,flat,[697,237,9,7]),raw,flat};
}
export async function foundryLight(){
  const device=await getDevice(),media={wall:sheet(),cast:sheet()},alloy=await shell();
  const stage=await rig(device,media);
  try{
    const {w,field}=await waterState();
    const base={scene:0,origin:0,surfaceField:field,water:0,time:0,reducedMotion:true};
    const lamp=at=>[[at,178,182,.96,.13]];
    hang(media.cast,alloy,null);
    const west=await light(stage,{...base,practicals:lamp(x-86)});
    const east=await light(stage,{...base,practicals:lamp(x+86)});
    const pull=new HouseCall(w);for(let i=0;i<33;i++)pull.tick(1/120,()=>{});
    const struck=pull.picture();hang(media.cast,alloy,struck);
    const ring=await light(stage,{...base,houseCall:struck,practicals:lamp(x-86)});
    const hand=sheet(),c=hand.getContext("2d");c.fillStyle="#703442";c.fillRect(672,174,46,41);
    stage.setPeople(hand);media.cast.getContext("2d").drawImage(hand,0,0);
    const held=await light(stage,{...base,houseCall:struck,practicals:lamp(x-86)});
    return {west:west.x,east:east.x,points:[west.pixels,east.pixels,ring.pixels],
      turn:struck.shell,wall:west.wall,clapper:east.clapper,onSkin:count(held.raw,held.flat,[677,178,36,32])};
  }finally{stage.close();device.destroy();}
}
