// Adapter and device acquisition, and the texture helpers every pass uses.
export async function getDevice() {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "low-power" })
    ?? await navigator.gpu.requestAdapter({ featureLevel: "compatibility" });
  if (!adapter) return null;
  const requiredFeatures = ["timestamp-query"].filter((feature) => adapter.features.has(feature));
  return adapter.requestDevice({ requiredFeatures });
}

export function texture(device, image, label, mipLevelCount = 1) {
  const target = device.createTexture({
    label,
    size: [image.width, image.height],
    format: "rgba8unorm",
    mipLevelCount,
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  try { upload(device, target, image); }
  catch (error) { target.destroy(); throw error; }
  return target;
}

export function upload(device, target, image, area) {
  const [x, y, width, height] = area ?? [0, 0, image.width, image.height];
  if (width <= 0 || height <= 0) return;
  device.queue.copyExternalImageToTexture(
    { source: image, origin: [x, y] }, { texture: target, origin: [x, y] }, [width, height],
  );
}

// A painted surface whose size can change. An area of null skips the upload;
// an undefined area uploads the whole image.
export function movingTexture(device, label) {
  let resource, view;
  return {
    get view() { return view; },
    refresh(image, area) {
      if (resource && resource.width === image.width && resource.height === image.height) {
        if (area !== null) upload(device, resource, image, area);
        return false;
      }
      const next = texture(device, image, label);
      resource?.destroy();
      resource = next;
      view = next.createView();
      return true;
    },
    close() { resource?.destroy(); },
  };
}

export function blankTexture(device, label, rgba = [128, 128, 128, 255]) {
  const target = device.createTexture({
    label, size: [1, 1], format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  });
  device.queue.writeTexture({ texture: target }, new Uint8Array(rgba), { bytesPerRow: 4 }, [1, 1]);
  return target;
}

export function samplers(device) {
  return {
    ink: device.createSampler({ label: "Stage", magFilter: "linear", minFilter: "linear", mipmapFilter: "linear" }),
    weave: device.createSampler({
      label: "Repeating board", magFilter: "linear", minFilter: "linear", mipmapFilter: "linear",
      addressModeU: "repeat", addressModeV: "repeat",
    }),
  };
}

export const mipCount = (width, height, cap = 6) =>
  Math.min(cap, Math.floor(Math.log2(Math.max(1, Math.min(width, height)))) + 1);
