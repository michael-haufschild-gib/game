import { getDevice, stageShaderSource, texture } from "../../web/engine/device.js";
import { worldFloats } from "../../web/engine/relief.js";

const width = 128, height = 108;

async function makePass(device) {
  const source = await stageShaderSource();
  const code = source + `@fragment fn proof(v:Vertex)->@location(0) vec4f {
    return vec4f(plateAt(v.position.xy + vec2f(896.0,395.0)),1.0);
  }`;
  const module = device.createShaderModule({code});
  return device.createRenderPipelineAsync({layout:"auto", vertex:{module,entryPoint:"vertex"},
    fragment:{module,entryPoint:"proof",targets:[{format:"rgba8unorm"}]}});
}

function resources(device) {
  const uniform = device.createBuffer({size:worldFloats*4,usage:GPUBufferUsage.UNIFORM});
  const frame = device.createTexture({size:[width,height],format:"rgba8unorm",
    usage:GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC});
  const read = device.createBuffer({size:width*height*4,usage:GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ});
  const sample = device.createSampler({minFilter:"linear",magFilter:"linear"});
  return {uniform,frame,read,sample};
}

function submit(device, pipeline, r, photos) {
  const data = [[0,{buffer:r.uniform}],[1,r.sample],[2,photos[0].createView()],[4,photos[1].createView()],[10,photos[0].createView()]];
  const group = device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
    entries:data.map(([binding,resource]) => ({binding,resource}))});
  const cmd = device.createCommandEncoder();
  const pass = cmd.beginRenderPass({colorAttachments:[{view:r.frame.createView(),
    loadOp:"clear",storeOp:"store",clearValue:{r:0,g:0,b:0,a:1}}]});
  pass.setPipeline(pipeline); pass.setBindGroup(0,group); pass.draw(3); pass.end();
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
