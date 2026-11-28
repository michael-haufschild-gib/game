import { lightCount } from "./relief.js";
import { heatPlume } from "../hearth/emission.js";
import { shaderSource } from "./shader-source.js";
const CELLS = 96 * 54;
const climateFloats=lightCount*4+8;

async function kernel(device, name) {
  return device.createShaderModule({code:await shaderSource("smoke-"+name),label:name});
}

function resources(device) {
  const buffer = (size) => device.createBuffer({ size, usage: GPUBufferUsage.STORAGE });
  return {
    fluid: [buffer(CELLS * 16), buffer(CELLS * 16)],
    pressure: [buffer(CELLS * 8), buffer(CELLS * 8)],
    frame: device.createBuffer({ size: climateFloats*4, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }),
    smoke: device.createTexture({ size: [96, 54], format: "rgba16float",
      usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
  };
}

async function operation(device, module, entryPoint, bindings) {
  const pipeline = await device.createComputePipelineAsync({ layout: "auto", compute: { module, entryPoint } });
  const bind = (items) => device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: items.map(([binding, resource]) => ({ binding, resource })),
  });
  let groups = bindings.map(bind);
  return {
    use(pass, variant=0) {
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, groups[variant]);
      pass.dispatchWorkgroups(12, 9);
    },
    rebind(items){groups=[bind(items)];},
  };
}

function flowBindings(res,figures) {
  return [[0,{buffer:res.frame}],[1,{buffer:res.fluid[0]}],[2,{buffer:res.fluid[1]}],[3,figures]];
}
async function steps(device, res, figures) {
  const [flow, pressure] = await Promise.all([kernel(device, "flow"), kernel(device, "pressure")]);
  const [stable, advected] = res.fluid.map((buffer) => ({ buffer }));
  const [a, b] = res.pressure.map((buffer) => ({ buffer }));
  const solve = (module, name, bindings) => operation(device, module, name, bindings);
  return Promise.all([
    solve(flow, "transport", figures ? [flowBindings(res,figures)] : []),
    solve(pressure, "divergence", [[[0, advected], [2, a]]]),
    solve(pressure, "relax", [[[1, a], [2, b]], [[1, b], [2, a]]]),
    solve(pressure, "correct", [[[0, advected], [1, a], [3, stable], [4, res.smoke.createView()]]]),
  ]);
}

function burningWicks(data,sources){
  let n=0;
  for(const source of sources){
    const [x,y,heat]=heatPlume(source);
    if(heat<=0)continue;
    data.set([x,y,source.lamp[2],heat],4*n);n++;
  }
  return n;
}

export async function atmosphere(device, figures) {
  const res = resources(device);
  const close = () => [...res.fluid, ...res.pressure, res.frame, res.smoke].forEach((item) => item.destroy());
  let kernels;
  try { kernels = await steps(device, res, figures); }
  catch (error) { close(); throw error; }
  const [flow, divergence, pressure, project] = kernels;
  let lastCenter;
  const data = new Float32Array(climateFloats);
  return {
    density: res.smoke.createView(),
    setFigures(figures){flow.rebind(flowBindings(res,figures));},
    advance(commands, view, state, lights) {
      const shift = view.center - (lastCenter ?? view.center);
      lastCenter = view.center;
      const fires=burningWicks(data,lights);
      const dt = state.reducedMotion ? 0 : Math.min(state.dt, 0.075);
      data.set([dt, shift, state.time, 1.8 + state.flow * 8],lightCount*4);
      data.set([state.actorWorldX - view.center + 480, state.floorY - 48, state.locomotion?.vx ?? 0, fires],lightCount*4+4);
      device.queue.writeBuffer(res.frame, 0, data);
      const pass = commands.beginComputePass({ label: "Transport and project warm stage air" });
      flow.use(pass); divergence.use(pass);
      for (let i = 0; i < 6; i++) pressure.use(pass, i % 2);
      project.use(pass);
      pass.end();
    },
    close,
  };
}
