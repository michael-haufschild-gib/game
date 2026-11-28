// Explicit bind group layouts shared by every stage pass, and the
// full-screen pipeline shape they all use.
const both = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT;
const filtered = { sampleType: "float" };

const entry = (binding, resource, visibility = both) => ({ binding, visibility, ...resource });

export function stageLayouts(device) {
  const frame = device.createBindGroupLayout({ label: "Frame", entries: [
    entry(0, { buffer: { type: "uniform" } }), entry(1, { sampler: { type: "filtering" } }),
    entry(2, { buffer: { type: "uniform" } }), entry(3, { sampler: { type: "filtering" } }),
  ] });
  const surfaces = device.createBindGroupLayout({ label: "Painted stage surfaces", entries:
    Array.from({ length: 12 }, (_, binding) =>
      entry(binding, { texture: binding === 10 ? { sampleType: "unfilterable-float" } : filtered })),
  });
  const pass = (label, bindings) => device.createBindGroupLayout({
    label, entries: bindings.map((binding) => entry(binding, { texture: filtered })),
  });
  return {
    frame, surfaces,
    stage: pass("Stage pass inputs", [0]),
    water: pass("Water pass inputs", [2]),
    atmosphere: pass("Air pass inputs", [4]),
    aerial: pass("Aerial pass inputs", [7, 8, 9]),
    none: device.createBindGroupLayout({ label: "No pass inputs", entries: [] }),
  };
}

export function textureLayout(device, label, count, withUniform = false) {
  const entries = [];
  if (withUniform) entries.push(entry(entries.length, { buffer: { type: "uniform" } }));
  entries.push(entry(entries.length, { sampler: { type: "filtering" } }));
  for (let i = 0; i < count; i++) entries.push(entry(entries.length, { texture: filtered }));
  return device.createBindGroupLayout({ label, entries });
}

export function bindGroup(device, layout, resources, label) {
  return device.createBindGroup({
    label, layout,
    entries: resources.map(([binding, resource]) => ({ binding, resource })),
  });
}

export const premultiplied = {
  color: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" },
  alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" },
};

export const additive = {
  color: { srcFactor: "one", dstFactor: "one", operation: "add" },
  alpha: { srcFactor: "one", dstFactor: "one", operation: "add" },
};

// format is one colour format, or a list for a pass with several outputs.
export function fullscreenPipeline(device, { label, module, fragment, layouts, format, blend }) {
  return device.createRenderPipelineAsync({
    label,
    layout: device.createPipelineLayout({ label, bindGroupLayouts: layouts }),
    vertex: { module, entryPoint: "vertex" },
    fragment: { module, entryPoint: fragment, targets: [format].flat().map((each) => ({ format: each, blend })) },
    primitive: { topology: "triangle-list" },
  });
}

// view is one target view, or a list matching the pipeline's outputs.
export function drawFullscreen(commands, { label, view, load, pipeline, groups }) {
  const pass = commands.beginRenderPass({
    label,
    colorAttachments: [view].flat().map((each) =>
      ({ view: each, loadOp: load ? "load" : "clear", storeOp: "store", clearValue: { r: 0, g: 0, b: 0, a: 0 } })),
  });
  pass.setPipeline(pipeline);
  groups.forEach((group, index) => pass.setBindGroup(index, group));
  pass.draw(3);
  return pass;
}
