import { getDevice, movingTexture } from "../../web/app/engine/gpu/device.js";
import { shaderModule } from "../../web/app/engine/gpu/shaders.js";
import { prepareCutout } from "../../web/app/engine/cutout-surface.js";
import { lightCount } from "../../web/app/engine/stage/world.js";

const layout=[96,54];
const dt=.05;
const cell=30*layout[0]+40;
function buffers(device){
  const grid=layout[0]*layout[1]*16;
  const flight=4*lightCount,values=new Float32Array(flight+8);
  values.set([dt,0,0,0,405,305,48,0],flight);
  const frame=device.createBuffer({size:values.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  const source=device.createBuffer({size:grid,usage:GPUBufferUsage.STORAGE});
  const target=device.createBuffer({size:grid,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
  const read=device.createBuffer({size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});
  device.queue.writeBuffer(frame,0,values);
  return {frame,source,target,read,close(){for(const b of [frame,source,target,read])b.destroy();}};
}
async function sample(device,pipeline,b,view){
  const rows=[{buffer:b.frame},{buffer:b.source},{buffer:b.target},view];
  const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
    entries:rows.map((resource,binding)=>({binding,resource}))});
  const command=device.createCommandEncoder(),pass=command.beginComputePass();
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(12,9);pass.end();
  command.copyBufferToBuffer(b.target,16*cell,b.read,0,16);
  device.queue.submit([command.finish()]);
  await b.read.mapAsync(GPUMapMode.READ);
  const velocity=new Float32Array(b.read.getMappedRange())[0];
  b.read.unmap();
  return velocity;
}
export async function densityAir(){
  const device=await getDevice(),sheet=document.createElement("canvas");
  const ctx=sheet.getContext("2d"),surface=movingTexture(device,"Variable-density obstacle");
  const b=buffers(device);
  try{
    const module=await shaderModule(device,"Stage air transport",["engine/shaders/smoke/flow"]);
    const pipeline=await device.createComputePipelineAsync({layout:"auto",compute:{module,entryPoint:"transport"}});
    const velocities=[],resized=[];
    for(const [scale,wall] of [[1,false],[1,true],[1.664,true],[1.664,false],[1,false]]){
      prepareCutout(ctx,scale);
      ctx.clearRect(0,0,960,540);
      if(wall)ctx.fillRect(399,299,12,12);
      const m=ctx.getTransform();
      const area=[Math.floor(399*m.a),Math.floor(299*m.d),Math.ceil(14*m.a),Math.ceil(14*m.d)];
      resized.push(surface.refresh(sheet,area));
      velocities.push(await sample(device,pipeline,b,surface.view));
    }
    return {velocities,resized};
  }finally{surface.close();b.close();device.destroy();}
}
