import { shaderModule } from "../gpu/shaders.js";
import { lightCount } from "../stage/world.js";

// Warm stage air: a 96 x 54 stable-fluid solve (transport, divergence, six
// Jacobi relaxations, projection). Heat comes from the plumes the game lists.
const CELLS = 96 * 54;
const climateFloats = lightCount * 4 + 8;

function resources(device) {
  const buffer = (size) => device.createBuffer({ size, usage: GPUBufferUsage.STORAGE });
  return {
    fluid: [buffer(CELLS * 16), buffer(CELLS * 16)],
    pressure: [buffer(CELLS * 8), buffer(CELLS * 8)],
    frame: device.createBuffer({ size: climateFloats * 4, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }),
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
    use(pass, variant = 0) {
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, groups[variant]);
      pass.dispatchWorkgroups(12, 9);
    },
    rebind(items) { groups = [bind(items)]; },
  };
}

const flowBindings = (res, figures) => [[0, { buffer: res.frame }], [1, { buffer: res.fluid[0] }], [2, { buffer: res.fluid[1] }], [3, figures]];

async function steps(device, res, figures) {
  const [flow, pressure] = await Promise.all([
    shaderModule(device, "Stage air transport", ["engine/shaders/smoke/flow"]),
    shaderModule(device, "Stage air pressure", ["engine/shaders/smoke/pressure"]),
  ]);
  const [stable, advected] = res.fluid.map((buffer) => ({ buffer }));
  const [a, b] = res.pressure.map((buffer) => ({ buffer }));
  return Promise.all([
    // The figures that stir the air are bound once the company plane exists.
    operation(device, flow, "transport", figures ? [flowBindings(res, figures)] : []),
    operation(device, pressure, "divergence", [[[0, advected], [2, a]]]),
    operation(device, pressure, "relax", [[[1, a], [2, b]], [[1, b], [2, a]]]),
    operation(device, pressure, "correct", [[[0, advected], [1, a], [3, stable], [4, res.smoke.createView()]]]),
  ]);
}

export async function stageAir(device, figures) {
  const res = resources(device);
  const close = () => [...res.fluid, ...res.pressure, res.frame, res.smoke].forEach((item) => item.destroy());
  let kernels;
  try { kernels = await steps(device, res, figures); }
  catch (error) { close(); throw error; }
  const [flow, divergence, pressure, project] = kernels;
  const data = new Float32Array(climateFloats);
  let lastCenter, stirred = Boolean(figures);
  return {
    density: res.smoke.createView(),
    setFigures(view) { flow.rebind(flowBindings(res, view)); stirred = true; },
    advance(commands, frame) {
      if (!stirred) return;
      const { view, air } = frame;
      const shift = view.center - (lastCenter ?? view.center);
      lastCenter = view.center;
      data.fill(0, 0, lightCount * 4);
      air.plumes.slice(0, lightCount).forEach((plume, i) => data.set(plume, 4 * i));
      data.set([frame.reducedMotion ? 0 : Math.min(frame.dt, 0.075), shift, frame.time, air.wind], lightCount * 4);
      data.set([...air.actor, Math.min(lightCount, air.plumes.length)], lightCount * 4 + 4);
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
