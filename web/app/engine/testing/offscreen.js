import { stageRenderer } from "../renderer.js";
import { neutralLook } from "../stage/look.js";

// A clear theatre for measurement: no haze, shafts, bloom, vignette or grain,
// so a probe sees what the stage passes themselves produce.
export const clearLook = Object.freeze({
  ...neutralLook,
  exposure: [1, 0, 0, 0], fog: [0, 0, 0, 0], shafts: [0, 0, 420, 0],
});

function fromHalf(h) {
  const sign = h & 0x8000 ? -1 : 1, exponent = (h >> 10) & 0x1f, fraction = h & 0x3ff;
  if (exponent === 0) return sign * 2 ** -14 * (fraction / 1024);
  if (exponent === 31) return fraction ? NaN : sign * Infinity;
  return sign * 2 ** (exponent - 15) * (1 + fraction / 1024);
}

async function copyOut(device, texture, width, height, bytes) {
  const bytesPerRow = Math.ceil((width * bytes) / 256) * 256;
  const buffer = device.createBuffer({ size: bytesPerRow * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  const commands = device.createCommandEncoder({ label: "Read back for a probe" });
  commands.copyTextureToBuffer({ texture }, { buffer, bytesPerRow }, [width, height]);
  device.queue.submit([commands.finish()]);
  await buffer.mapAsync(GPUMapMode.READ);
  const rows = new Uint8Array(buffer.getMappedRange()).slice();
  buffer.destroy();
  return { rows, bytesPerRow };
}

// Renders frames offscreen at a fixed size and reads the result back: the
// displayed image as RGBA bytes, or an internal target as linear floats.
export async function offscreenStage(device, { stage, effects = [], width = 960, height = 540 }) {
  const adjustments = { id: "probe adjustments", pack: (data, block, frame) => frame.adjust?.(data, block) };
  const renderer = await stageRenderer(device, { stage, effects: [...effects, adjustments], format: "rgba8unorm" });
  const output = device.createTexture({
    label: "Probe output", size: [width, height], format: "rgba8unorm",
    usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
  });
  return {
    renderer,
    async render(frame) {
      renderer.render(frame, output.createView(), width, height);
      const { rows, bytesPerRow } = await copyOut(device, output, width, height, 4);
      const pixels = new Uint8Array(width * height * 4);
      for (let y = 0; y < height; y++) pixels.set(rows.subarray(y * bytesPerRow, y * bytesPerRow + width * 4), y * width * 4);
      return pixels;
    },
    // name: "lit", "scene", "air", "veil" or "hdr" after a render; RGBA linear radiance.
    async read(name) {
      const target = renderer.targets[name];
      const { rows, bytesPerRow } = await copyOut(device, target.texture, target.width, target.height, 8);
      const out = new Float32Array(target.width * target.height * 4);
      for (let y = 0; y < target.height; y++) {
        const row = new Uint16Array(rows.buffer, y * bytesPerRow, target.width * 4);
        for (let i = 0; i < row.length; i++) out[y * target.width * 4 + i] = fromHalf(row[i]);
      }
      return { width: target.width, height: target.height, pixels: out };
    },
    close() { renderer.close(); output.destroy(); },
  };
}
