import { getDevice, texture } from "../../web/app/engine/gpu/device.js";
import { stageAir } from "../../web/app/engine/passes/smoke.js";
import { heatPlumes } from "../../web/app/game/compose/stage-frame.js";

const inspection = `
@group(0) @binding(0) var fog: texture_2d<f32>;
@group(0) @binding(1) var<storage,read_write> values: array<f32>;
@compute @workgroup_size(1)
fn probe() {
  var above = 0.0;
  var below = 0.0;
  var total = 0.0;
  for(var y=0; y<54; y++) {
    for(var x=0; x<96; x++) {
      let d=textureLoad(fog,vec2i(x,y),0).z;
      total+=d;
      if y<26 {above+=d;}
      if y>35 {below+=d;}
    }
  }
  values[0]=total; values[1]=above; values[2]=below;
}`;

async function sampler(device, density) {
  const module = device.createShaderModule({ code: inspection });
  const pipe = await device.createComputePipelineAsync({ layout: "auto", compute: { module, entryPoint: "probe" } });
  const results = device.createBuffer({ size: 12, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
  const read = device.createBuffer({ size: 12, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  const group = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [
    { binding: 0, resource: density }, { binding: 1, resource: { buffer: results } },
  ] });
  return {
    async sample() {
      const cmd = device.createCommandEncoder();
      const compute = cmd.beginComputePass();
      compute.setPipeline(pipe); compute.setBindGroup(0, group); compute.dispatchWorkgroups(1); compute.end();
      cmd.copyBufferToBuffer(results, 0, read, 0, 12);
      device.queue.submit([cmd.finish()]);
      await read.mapAsync(GPUMapMode.READ);
      const values = [...new Float32Array(read.getMappedRange())];
      read.unmap();
      return values;
    },
    close() { read.destroy(); results.destroy(); },
  };
}

// The same description of the air the game gives each frame: plumes from
// the lit sources, the house draught and Mara standing far to the left.
function runSmoke(device,air,frame,lights,steps){
  for(let i=0;i<steps;i++){
    const cmd=device.createCommandEncoder();
    frame.time+=frame.dt;
    air.advance(cmd,{...frame,air:{plumes:heatPlumes(lights),wind:1.8,actor:[20,375,0]}});
    device.queue.submit([cmd.finish()]);
  }
}
export async function probeAir() {
  const device = await getDevice();
  const cast = document.createElement("canvas");
  cast.width = 960; cast.height = 540;
  cast.getContext("2d").clearRect(0, 0, 960, 540);
  const silhouette = texture(device, cast, "Smoke probe occluders");
  const air = await stageAir(device, silhouette.createView());
  const gather = await sampler(device, air.density);
  try {
    const before = await gather.sample();
    const lights=[{lamp:[390,305,240,1.4],flame:1,heat:0}];
    const frame = { view: { center: 480 }, dt: 0.05, time: 0, reducedMotion: false };
    runSmoke(device,air,frame,lights,12);
    const glass=await gather.sample();
    lights[0].vent=[390,295,1.4];
    runSmoke(device,air,frame,lights,90);
    const after = await gather.sample();
    return {before,glass,after};
  } finally {
    gather.close(); air.close(); silhouette.destroy(); device.destroy();
  }
}
