import { getDevice, texture } from "../../web/app/engine/gpu/device.js";
import { inline } from "../../web/app/engine/gpu/shaders.js";
import { stageModule } from "../../web/app/engine/stage/program.js";
import { worldBlock } from "../../web/app/engine/stage/world.js";

const width = 128, height = 108;
const world = worldBlock([]);

// The stage's own lookup of the two backcloths across their painted lap.
const proof = inline(`@fragment fn proof(v:Vertex)->@location(0) vec4f {
    return vec4f(plateAt(v.position.xy + vec2f(896.0,395.0)),1.0);
}`);

async function makePass(device) {
  const module = await stageModule(device, world, [], [proof]);
  return device.createRenderPipelineAsync({layout:"auto", vertex:{module,entryPoint:"vertex"},
    fragment:{module,entryPoint:"proof",targets:[{format:"rgba8unorm"}]}});
}

function resources(device) {
  const uniform = device.createBuffer({size:world.bytes,usage:GPUBufferUsage.UNIFORM});
  const frame = device.createTexture({size:[width,height],format:"rgba8unorm",
    usage:GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC});
  const read = device.createBuffer({size:width*height*4,usage:GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ});
  const sample = device.createSampler({minFilter:"linear",magFilter:"linear"});
  return {uniform,frame,read,sample};
}

function group(device, pipeline, index, entries) {
  return device.createBindGroup({layout:pipeline.getBindGroupLayout(index),
    entries:entries.map(([binding,resource]) => ({binding,resource}))});
}

function submit(device, pipeline, r, [near, far]) {
  const frame = group(device,pipeline,0,[[0,{buffer:r.uniform}],[1,r.sample]]);
  const plates = group(device,pipeline,1,[[0,near.createView()],[2,far.createView()],[9,near.createView()]]);
  const cmd = device.createCommandEncoder();
  const pass = cmd.beginRenderPass({colorAttachments:[{view:r.frame.createView(),
    loadOp:"clear",storeOp:"store",clearValue:{r:0,g:0,b:0,a:1}}]});
  pass.setPipeline(pipeline); pass.setBindGroup(0,frame); pass.setBindGroup(1,plates); pass.draw(3); pass.end();
  cmd.copyTextureToBuffer({texture:r.frame},{buffer:r.read,bytesPerRow:width*4},[width,height]);
  device.queue.submit([cmd.finish()]);
}

export async function createGpuProof() {
  const device = await getDevice();
  if (!device) throw Error("The registration proof requires WebGPU");
  const pipeline = await makePass(device), r = resources(device);
  let former;
  return {
    async sample(photos) {
      const near = former ?? texture(device,photos[0],"Calibrated leading plate");
      const far = texture(device,photos[1],"Calibrated adjoining plate");
      submit(device,pipeline,r,[near,far]);
      await r.read.mapAsync(GPUMapMode.READ);
      const bytes = new Uint8Array(r.read.getMappedRange()).slice();
      r.read.unmap();
      near.destroy();
      former = far;
      return bytes;
    },
    close() { former?.destroy(); r.uniform.destroy(); r.frame.destroy(); r.read.destroy(); device.destroy(); },
  };
}
