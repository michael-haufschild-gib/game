import { getDevice } from "../../web/app/engine/gpu/device.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { GasField } from "../../web/app/effects/hearth/field.js";
import { firelightSheet } from "../../web/app/effects/hearth/light-sheet.js";
import { loadMouthMaterials,drawMouth } from "../../web/app/effects/hearth/materials.js";
import { mouthFor } from "../../web/app/effects/hearth/mouths.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { recessedScenery } from "../../web/app/scenery/upstage/recess.js";
import { count } from "./shades-probe.mjs";
import { rig,sheet,waterState } from "./stage-probe.mjs";

const marks=new Map([[14,[[87,98],[70,52]]],[15,[[51,94],[62,70]]],
  [16,[[71,88],[60,76]]],[26,[[56,24],[82,25]]],[44,[[119,176],[86,157]]]]);
const rgb=(pixels,i)=>pixels[i]+pixels[i+1]+pixels[i+2];
function at(m,[u,v]){
  const dx=u*m.width/m.w;
  return [Math.round(m.x+dx),Math.round(m.y+v*m.height/m.h+dx*m.shear)];
}
function throughFitting(m,gas,heat){
  const card=sheet({willReadFrequently:true}).getContext("2d");
  drawMouth(card,m,gas,heat);
  return card.getImageData(0,0,960,540).data;
}
function blocked(scene,m,heat){
  const bright=sheet(),c=bright.getContext("2d");
  c.fillStyle="#fff";c.fillRect(0,0,960,540);
  const black=throughFitting(m,null,heat),white=throughFitting(m,bright,heat);
  return marks.get(scene).map(mark=>{
    const [x,y]=at(m,mark),i=(y*960+x)*4;
    return rgb(white,i)-rgb(black,i);
  });
}
function stateFor(scene,field){
  const origin=scene*960,room={scene,origin};
  const state={scene,origin,locations:[room],time:0,reducedMotion:true,water:0,surfaceField:field,
    flow:0,actorWorldX:origin+470,floorY:423,terrain:[]};
  return {room,state,view:{x:origin,center:origin+480,w:960,h:540,y:0}};
}
function capture(surface){return surface.getContext("2d").getImageData(0,0,960,540).data;}
async function exposure(stage,paper,fire,lab){
  const {room,state,view,recess,plate,surface,wave,film}=lab;
  room.firebox=fire.heat;room.fireboxGas=fire.image();
  film.paint(state,view);stage.setFirelight(film.image);
  recess.paint(state,view);state.hasRecess=recess.active;stage.setRecess(recess.image);
  paper.draw(view,{...state,surface:wave},{index:room.scene,plates:[plate,plate]});
  return [await stage.paint(state,view.center),capture(surface)];
}
function receiver(m){
  return [Math.max(4,Math.floor(m.x)-25),Math.round(m.y+m.height*.58),15,16];
}
function region(m){
  return [Math.floor(m.x),Math.floor(m.y),Math.min(960-Math.floor(m.x),Math.ceil(m.width)),Math.ceil(m.height)];
}
async function rehearse(stage,w,field,scene,blank,film){
  const m=mouthFor(scene),plate=sheet();
  plate.getContext("2d").drawImage(await decodePlate(platePath(scene)),0,0,960,540);
  stage.setWall(plate);
  const surface=sheet({willReadFrequently:true}),recess=recessedScenery(),wave=new Float32Array(128);
  const paper=canvasRenderer(surface,plate,{plane:blank,flies:blank,recess,firelight:film,upstage:{active:false}});
  const lab={...stateFor(scene,field),plate,wave,surface,recess,film};
  const fire=new GasField(w,m.slot,0,0);
  const cold=await exposure(stage,paper,fire,lab);
  for(let i=0;i<16;i++)fire.step(.93,-.65,.15,false);
  const west=await exposure(stage,paper,fire,lab),x=fire.heat.cx;
  for(let i=0;i<16;i++)fire.step(.93,.65,.15,false);
  const east=await exposure(stage,paper,fire,lab);
  const screens=cold.map((frame,i)=>({lit:count(frame,east[i],region(m),12),
    moving:count(west[i],east[i],region(m),8),wall:count(frame,east[i],receiver(m),4)}));
  const fittings=blocked(scene,m,fire.heat);
  const revision=recess.revision;recess.paint(lab.state,lab.view);
  return {scene,screens,fittings,lean:fire.heat.cx-x,held:recess.revision===revision,damage:recess.damage};
}
export async function fireboxProof(){
  if(!await loadMouthMaterials())throw Error("Cold lining and surveyed iron did not decode");
  const {w,field}=await waterState(),device=await getDevice(),blank=sheet(),film=firelightSheet();
  const stage=await rig(device,{wall:sheet(),cast:blank,firelight:film.image});
  try{
    const report=[];
    for(const scene of marks.keys())report.push(await rehearse(stage,w,field,scene,blank,film));
    return report;
  }finally{stage.close();device.destroy();}
}
