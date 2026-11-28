import { getDevice } from "../../web/app/engine/gpu/device.js";
import { backlight } from "../../web/app/lighting/canvas.js";
import { lightsInView } from "../../web/app/lighting/incident.js";
import { curtainKeepers,keeperStock } from "../../web/app/scenery/practicals/keepers.js";
import { loadShade } from "../../web/app/cast/shades/paper.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";
import { count } from "./shades-probe.mjs";
import { lockBeam } from "./lock-beam-probe.mjs";

function paper(room){
  const c=sheet().getContext("2d");
  curtainKeepers(c,room);
  return c.getImageData(0,0,960,540).data;
}
function desk(wall){
  const c=wall.getContext("2d");
  c.fillStyle="#867f70";c.fillRect(0,0,960,540);
}
function matte(room,cast){
  const p=sheet(),c=p.getContext("2d");
  desk(p);backlight()(c,cast,lightsInView(room,0));
  return c.getImageData(0,0,960,540).data;
}
function sample(a,b,area){
  return {gpu:count(a[0],b[0],area,3),canvas:count(a[1],b[1],area,3)};
}
export async function boxOptics(){
  await loadShade("the-box-keepers");
  const {field}=await waterState(),device=await getDevice(),cast=sheet(),wall=sheet();desk(wall);
  const stage=await rig(device,{cast,wall});
  try{
    const far={scene:0,origin:0,started:true,actorX:230,boxKeepers:keeperStock(0),time:0,
      water:0,surfaceField:field,reducedMotion:true};
    const near={...far,actorX:700},named={...far,lowerRowNamed:true};
    const prints=[paper(far),paper(near),paper(named)];
    const photograph=async room=>[await stage.paint(room),matte(room,cast)];
    const initial=await photograph(far),open=await photograph(near);
    const lock=await lockBeam(stage,field,wall);
    const c=cast.getContext("2d");c.fillStyle="#39342c";c.fillRect(604,352,22,41);
    const shadow=await photograph(near);
    return {lock,hands:count(prints[0],prints[1],[678,298,44,65]),third:count(prints[0],prints[2],[546,188,26,34]),
      other:count(prints[0],prints[2],[677,297,101,66]),wall:sample(open,initial,[606,365,98,38]),
      reflected:count(open[0],initial[0],[665,476,68,54],3),cast:sample(open,shadow,[587,365,15,33])};
  }finally{stage.close();device.destroy();}
}
