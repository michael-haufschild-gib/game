import { createStage } from "../../web/app/game/compose/scene.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { houseProjection } from "../../web/app/game/compose/projection.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";

const scene=22,origin=scene*960,center=origin+500;
const view={x:center-187.5,y:423-844*375/390*.78,center,w:375,h:844*375/390,scale:390/375};
function flat(room) {
  return {...room,basins:room.basins?.map(t=>({...t,height:null}))};
}
function changed(a,b,x0,y0,x1,y1) {
  let count=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const px=Math.floor((origin+x-view.x)*390/view.w),py=Math.floor((y-view.y)*844/view.h);
    const i=4*(390*py+px);
    if([0,1,2].some(c=>Math.abs(a[i+c]-b[i+c])>2))count++;
  }
  return count;
}
async function photo(renderer,stage,state,plate) {
  stage.paint(state,view);
  renderer.draw(view,state,{index:scene,plates:[plate,plate],daylight:[0,0]});
  const image=await createImageBitmap(renderer.canvas),out=document.createElement("canvas");
  out.width=390;out.height=844;
  const ctx=out.getContext("2d");ctx.drawImage(image,0,0);image.close();
  return ctx.getImageData(0,0,390,844).data;
}
function wetFrame(w){
  w.visit(scene);
  const seed={version:1,started:true,scene,machine:machineSave(w),actorX:410};
  const journey=createJourney(w,seed,()=>{});
  journey.trail.pan(center);journey.tick(1/60);
  w.grab(0);w.drag_to(438,370);w.release();
  for(let i=0;i<4;i++)journey.tick(1/60);
  const frame=journey.snapshot(375);
  return {...frame,time:1,dt:0,reducedMotion:true,renderer:"WebGPU"};
}
export async function checkBasinPixels(){
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports,stage=await createStage(w),plate=await decodePlate(platePath(scene));
  const holder=document.createElement("div"),renderer=await houseProjection(holder,plate,stage);
  try{
    renderer.canvas.width=390;renderer.canvas.height=844;
    const state=wetFrame(w),still={...flat(state),locations:state.locations.map(flat)};
    const a=await photo(renderer,stage,still,plate),b=await photo(renderer,stage,state,plate);
    return {renderer:renderer.mode,bronze:changed(a,b,400,335,476,368),iron:changed(a,b,536,335,610,368)};
  }finally{renderer.dispose();}
}
