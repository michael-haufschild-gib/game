import { getDevice, makePipeline, texture, upload } from "../../web/engine/device.js";
import { uniformData } from "../../web/engine/material.js";
import { worldFloats } from "../../web/engine/relief.js";
import { collectWicks,finishWicks } from "../../web/engine/wicks.js";
import { theatreLamp } from "../../web/rigging/footlight.js";
import { engraving } from "../../web/rigging/material.js";

const width=960,height=540;
export function sheet(settings) {
  const el=document.createElement("canvas");
  el.width=width;el.height=height;
  el.getContext("2d",settings);
  return el;
}
function paintings() {
  const wall=sheet(),cast=sheet();
  cast.getContext("2d").clearRect(0,0,width,height);
  const ctx=wall.getContext("2d");
  ctx.fillStyle="#a09882";ctx.fillRect(0,0,width,height);
  for(let y=350;y<463;y+=6){
    ctx.fillStyle=(y%12===2)?"#d8d0b2":"#40443f";ctx.fillRect(0,y,width,3);
  }
  return {wall,cast};
}
function sample(pixels,x,y) {return pixels[4*(y*width+x)];}
function luminance(pixels,x,y) {
  let sum=0;
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)sum+=sample(pixels,x+dx,y+dy);
  return sum/25;
}
export function difference(a,b,x0,y0,x1,y1) {
  let sum=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)sum+=Math.abs(sample(a,x,y)-sample(b,x,y));
  return sum/((x1-x0)*(y1-y0));
}

export async function rig(device,media) {
  const pipeline=await makePipeline(device,"rgba8unorm");
  const values=new Float32Array(worldFloats);
  const buffer=device.createBuffer({size:values.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  const plate=texture(device,media.wall,"Reference wall"),people=texture(device,media.cast,"Moving body");
  const flies=texture(device,media.cast,"Near wing");
  const bodies=texture(device,media.cast,"Person cutout at working depth");
  const rear=texture(device,media.cast,"Distant caster"),mask=texture(device,media.mask??media.cast,"River aperture");
  const recess=texture(device,media.recess??media.cast,"Scenic opening");
  const gas=texture(device,media.firelight??media.cast,"Emitting gas behind the fittings");
  const smoke=device.createTexture({size:[96,54],format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING});
  const target=device.createTexture({size:[width,height],format:"rgba8unorm",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC});
  const read=device.createBuffer({size:width*height*4,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
  const sampler=device.createSampler({magFilter:"linear",minFilter:"linear"});
  const items=[{buffer},sampler,plate.createView(),people.createView(),plate.createView(),smoke.createView(),
    flies.createView(),bodies.createView(),rear.createView(),mask.createView(),recess.createView(),gas.createView()];
  const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:items.map((resource,binding)=>({binding,resource}))});
  return {
    setWall(source){upload(device,plate,source);},
    setFront(source){upload(device,flies,source);},
    setPeople(source){upload(device,bodies,source);},
    setRear(source){upload(device,rear,source);},
    setRecess(source){upload(device,recess,source);},
    setFirelight(source){upload(device,gas,source);},
    async paint(state,center=480,materialControl) {
      uniformData(values,{center,w:960,h:540,y:0},state,null,{index:state.scene,daylight:[0,0]});
      materialControl?.(values);
      device.queue.writeBuffer(buffer,0,values); upload(device,people,media.cast);
      const cmd=device.createCommandEncoder();
      const pass=cmd.beginRenderPass({colorAttachments:[{view:target.createView(),loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});
      pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.draw(3);pass.end();
      cmd.copyTextureToBuffer({texture:target},{buffer:read,bytesPerRow:width*4},[width,height]);
      device.queue.submit([cmd.finish()]);
      await read.mapAsync(GPUMapMode.READ);
      const pixels=new Uint8Array(read.getMappedRange()).slice();read.unmap();
      return pixels;
    },
    close() {for(const resource of [read,target,people,plate,buffer,smoke,flies,bodies,rear,mask,recess,gas])resource.destroy();}
  };
}
function flyCenter(pixels) {
  const row=70,seen=[];
  for(let x=0;x<width;x++){
    const i=4*(row*width+x);
    if(pixels[i+1]>pixels[i]*2.2)seen.push(x);
  }
  return (seen[0]+seen.at(-1))*.5;
}

async function advanceLens(stage,state) {
  const source=sheet(),paint=source.getContext("2d");
  paint.fillStyle="#18e7bf";paint.fillRect(0,0,width,height);
  stage.setFront(source);
  const near=flyCenter(await stage.paint(state,250));
  const far=flyCenter(await stage.paint(state,350));
  return near-far;
}
export async function waterState(){
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports;w.surface_reset();
  return {w,field:new Float32Array(w.memory.buffer,w.surface_field(),w.surface_count()*w.surface_rows())};
}
function placeSource(ctx,state,lamp) {
  collectWicks(ctx,state,0);
  ctx.save();
  ctx.translate(lamp.x,lamp.y);
  theatreLamp(ctx,state,lamp,engraving(ctx));
  ctx.restore();
  finishWicks(ctx);
}
async function shadeMachine(stage,media,state,source,lamp) {
  const board=media.cast.getContext("2d");
  board.fillStyle="#a09882";board.fillRect(383,289,75,49);
  lamp.x=236;placeSource(source,state,lamp);
  const bare=await stage.paint(state);
  const body=sheet(),ink=body.getContext("2d");
  ink.fillStyle="#443933";ink.fillRect(388,290,21,50);
  board.drawImage(body,0,0);stage.setPeople(body);
  const blocked=await stage.paint(state);
  lamp.x=536;placeSource(source,state,lamp);
  const moved=await stage.paint(state);
  return [bare,blocked,moved].map(p=>luminance(p,418,310));
}
export async function probeStage() {
  const device=await getDevice(), media=paintings();
  const stage=await rig(device,media);
  try {
    const {w,field}=await waterState();
    const lamp={kind:4,x:236,y:325,visible:true};
    const state={scene:0,origin:0,time:0,reducedMotion:true,water:0,surfaceField:field};
    const source=sheet().getContext("2d");
    placeSource(source,state,lamp);
    const bare=await stage.paint(state);
    const ink=media.cast.getContext("2d");ink.fillStyle="#443933";ink.fillRect(388,290,24,50);
    const left=await stage.paint(state);
    lamp.x=536;
    placeSource(source,state,lamp);
    const right=await stage.paint(state);
    ink.clearRect(0,0,width,height);
    const otherBare=await stage.paint(state);
    w.surface_disturb_at(499,60,58);
    for(let n=0;n<14;n++)w.surface_tick(1/60);
    const wet=await stage.paint(state);
    const gear=await shadeMachine(stage,media,state,source,lamp);
    return {
      downstage:[luminance(bare,435,310),luminance(left,435,310),luminance(right,435,310)],
      upstage:[luminance(otherBare,365,310),luminance(right,365,310),luminance(left,365,310)],
      dry:difference(otherBare,wet,420,290,580,355),water:difference(otherBare,wet,420,472,580,521),
      flyTravel:await advanceLens(stage,state),
      gear,
    };
  } finally {stage.close();device.destroy();}
}
