import { houseProjection } from "../../web/app/game/compose/projection.js";
import { createStage } from "../../web/app/game/compose/scene.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { dressResidents } from "../../web/app/cast/company/resident-paper.js";

function makeSheet() {
  const page=document.createElement("canvas");
  page.width=1024;page.height=656;
  const ink=page.getContext("2d");
  ink.fillStyle="#191714";ink.fillRect(0,0,page.width,page.height);
  return page;
}
function paste(sheet,canvas,index,label) {
  const ink=sheet.getContext("2d");
  const x=index%4*256,y=Math.floor(index/4)*164;
  ink.drawImage(canvas,x,y,256,144);
  ink.fillStyle="#e2d2bc";ink.font="14px Georgia";
  ink.fillText(label,x+5,y+159,247);
}
function emulsion(page) {
  const ink=page.getContext("2d"),px=ink.getImageData(0,0,page.width,page.height).data;
  let blank=0;
  for(let i=0;i<16;i++) {
    const x=(i%4)*256,y=Math.floor(i/4)*164;
    let hi=0;
    for(let row=y;row<y+144;row+=13)for(let col=x;col<x+256;col+=11){
      const j=4*(row*page.width+col);
      hi=Math.max(hi,px[j],px[j+1],px[j+2]);
    }
    if(hi<32)blank++;
  }
  return blank;
}
function stagePosition(w,scene) {
  w.visit(scene);
  const j=createJourney(w,{version:1,started:true,scene,actorX:378,machine:machineSave(w)},()=>{});
  const center=scene*960+480;
  j.trail.pan(center);
  const state={...j.snapshot(960),time:16,dt:1/32,reducedMotion:true,renderer:"WebGPU"};
  return {state,view:{x:center-480,y:0,center,w:960,h:540,scale:1}};
}
async function paintView(renderer,stage,w,scene,plates) {
  const {state,view}=stagePosition(w,scene);
  stage.paint(state,view);
  renderer.draw(view,state,{index:scene,plates,daylight:[Number(scene===63),Number(scene>=62)]});
  // Capture in the submission's task, before the browser presents the canvas.
  return {image:await createImageBitmap(renderer.canvas),label:state.sceneName};
}
export async function paintedRoute() {
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports,stage=await createStage(w);
  await dressResidents();
  const holder=document.createElement("div");
  let near=await decodePlate(platePath(0));
  const renderer=await houseProjection(holder,near,stage);
  if(renderer.mode!=="WebGPU")throw Error("Expected the real WebGPU renderer");
  renderer.canvas.width=768;renderer.canvas.height=432;
  const pages=[],details=[];
  let page,blank=0;
  try {
    for(let scene=0;scene<w.scene_count();scene++){
      const far=scene===63?near:await decodePlate(platePath(scene+1));
      const {image,label}=await paintView(renderer,stage,w,scene,[near,far]);
      if(scene%16===0)page=makeSheet();
      paste(page,image,scene%16,label);
      if([26,58,63].includes(scene))details.push({scene,uri:detail(image)});
      image.close();near=far;
      if(scene%16===15){blank+=emulsion(page);pages.push(page.toDataURL("image/webp",.81));}
    }
  } finally {renderer.dispose();}
  return {pages,details,blank};
}
function detail(image) {
  const plate=document.createElement("canvas");plate.width=image.width;plate.height=image.height;
  plate.getContext("2d").drawImage(image,0,0);
  return plate.toDataURL("image/webp",.89);
}
