import { getDevice } from "../../web/app/engine/gpu/device.js";
import { paintCurtainMask } from "../../web/app/circles/07-violence/apparatus/fire-matte.js";
import { galleryLights } from "../../web/app/scenery/plates/places.js";
import { lightsInView } from "../../web/app/lighting/incident.js";
import { rig,sheet,waterState } from "./stage-probe.mjs";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { drawActor } from "../../web/app/cast/company/mara.js";
import { performerPlane } from "../../web/app/engine/performers.js";
import { warmCostume } from "../../web/app/lighting/relighting/atlas.js";

const origin=46*960,camera=origin+480;
const clearIron=(buffer,block)=>buffer.fill(0,block.offset("ironPose"),block.offset("ironPose")+16);
const px=([x,y])=>4*(960*Math.round(y)+Math.round(x));
function rayFromPort([x,y],hem,[lx,ly]){
  const t=22/108,r=129/100,a=Math.max(-.15,Math.min(.15,(hem.shadowX-hem.targetX)*.12));
  const {x:cx,y:cy}=hem.props[8];
  return [(cx+x*r*Math.cos(a)-y*Math.sin(a)-lx*t)/(1-t),(cy+x*r*Math.sin(a)+y*Math.cos(a)-ly*t)/(1-t)];
}
function makeState(record,field){
  return {...record,origin,cameraX:camera,water:0,time:0,reducedMotion:true,surfaceField:field,
    renderer:"WebGPU",floorY:423,actorX:497,actorWorldX:origin+497,facing:1,
    locomotion:{mode:0,vx:0,walked:0},dt:1/60,t:0};
}
function canvasShade(state){
  const c=sheet().getContext("2d");
  const lights=lightsInView(state,origin);
  paintCurtainMask(c,[0,0,960,540],[1,1],lights);
  return c.getImageData(0,0,960,540).data;
}
export async function sightSlot(rooms){
  const device=await getDevice(),media={wall:sheet(),cast:sheet()},stage=await rig(device,media);
  try{
    const {field}=await waterState(),states=rooms.map(r=>makeState(r,field));
    const [closed,raised]=states,lantern=galleryLights(46);
    const aperture=rayFromPort([-19,-77],closed,lantern),plate=rayFromPort([-19,-65],closed,lantern);
    const actor=media.cast.getContext("2d");
    actor.fillStyle="#aaa7a3";actor.fillRect(395,270,225,205);stage.setPeople(media.cast);
    const a=await stage.paint(closed,camera),off=await stage.paint(closed,camera,clearIron);
    const b=await stage.paint(raised,camera),canvas=canvasShade(closed);
    const measurements={slit:off[px(aperture)]-a[px(aperture)],plate:off[px(plate)]-a[px(plate)],
      canvasSlit:canvas[px(aperture)+3],canvasPlate:canvas[px(plate)+3]};
    let shifted=0;
    for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>4)shifted++;
    actor.clearRect(0,0,960,540);
    const cast=performerPlane(actor);cast.begin(true);const original=await loadActor("mara");await warmCostume();
    drawActor(actor,closed,{distance:0,moving:0,sitting:0},original);stage.setPeople(cast.image);
    const under=await stage.paint(closed,camera),bare=await stage.paint(closed,camera,clearIron);
    let dressed=0;
    for(let i=0;i<under.length;i+=4)if(bare[i]-under[i]>3)dressed++;
    return {...measurements,shifted,dressed,opening:raised.props[8].y-closed.props[8].y};
  }finally{stage.close();device.destroy();}
}
