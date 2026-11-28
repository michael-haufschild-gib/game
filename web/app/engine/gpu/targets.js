// Render targets sized from the projection. Each owns its texture and the
// views passes bind; resizing rebuilds them and bumps the generation, which
// tells passes to rebuild bind groups that reference the old views.
const hdrUsage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC;

export function renderTarget(device, label, { format = "rgba16float", mips = 1 } = {}) {
  let resource = null;
  const target = {
    label, format, generation: 0, width: 0, height: 0, views: [], view: null,
    resize(width, height) {
      const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
      if (resource && w === target.width && h === target.height) return false;
      resource?.destroy();
      const levels = Math.max(1, Math.min(mips, Math.floor(Math.log2(Math.min(w, h))) + 1));
      resource = device.createTexture({ label, size: [w, h], format, mipLevelCount: levels, usage: hdrUsage });
      target.width = w;
      target.height = h;
      target.texture = resource;
      target.view = resource.createView();
      target.views = Array.from({ length: levels }, (_, level) =>
        resource.createView({ baseMipLevel: level, mipLevelCount: 1 }));
      target.generation++;
      return true;
    },
    close() { resource?.destroy(); resource = null; },
  };
  return target;
}

export function colourAttachment(view, load = false) {
  return { view, loadOp: load ? "load" : "clear", storeOp: "store", clearValue: { r: 0, g: 0, b: 0, a: 0 } };
}
