import { blankTexture, mipCount, texture } from "../gpu/device.js";
import { bindGroup, drawFullscreen, fullscreenPipeline, textureLayout } from "../gpu/pipelines.js";
import { postModule } from "./program.js";

const format = "rgba8unorm";
const usage = GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT;

// Backcloths on the GPU: painting and depth in one mipmapped texture. A
// plate is composed once and kept while it stays adjacent to the camera.
export async function plateComposer(device, sampler, mips) {
  const layout = textureLayout(device, "Backcloth and depth", 2);
  const module = await postModule(device, "Backcloth composition", ["post/plate"]);
  const pipeline = await fullscreenPipeline(device, { label: "Compose backcloth", module, fragment: "plateFragment", layouts: [layout], format });
  const noDepth = blankTexture(device, "No depth map", [0, 0, 0, 0]);
  function compose(plate, depth) {
    const levels = mipCount(plate.width, plate.height, 5);
    const target = device.createTexture({ label: "Backcloth", size: [plate.width, plate.height], format, mipLevelCount: levels, usage });
    const painting = texture(device, plate, "Backcloth painting");
    const distance = depth ? texture(device, depth, "Backcloth depth") : null;
    const views = Array.from({ length: levels }, (_, level) => target.createView({ baseMipLevel: level, mipLevelCount: 1 }));
    const group = bindGroup(device, layout, [[0, sampler], [1, painting.createView()], [2, (distance ?? noDepth).createView()]]);
    const commands = device.createCommandEncoder({ label: "Compose backcloth" });
    drawFullscreen(commands, { label: "Backcloth", view: views[0], pipeline, groups: [group] }).end();
    mips.encode(commands, views, format, mips.groups(views));
    device.queue.submit([commands.finish()]);
    painting.destroy();
    distance?.destroy();
    return target;
  }
  return { compose, close() { noDepth.destroy(); } };
}

// The two plates the camera straddles. Plates the game says are coming next
// are composed ahead, one per frame, so a crossing finds them ready.
export function backdrops(composer) {
  const slots = new Map();
  let pair = [], views = [];
  const key = (plate, depth) => slots.get(plate)?.depth === (depth ?? null);
  function ensure(plate, depth) {
    if (key(plate, depth)) return slots.get(plate);
    slots.get(plate)?.gpu.destroy();
    const slot = { depth: depth ?? null, gpu: composer.compose(plate, depth) };
    slots.set(plate, slot);
    return slot;
  }
  function update({ plates, depths = [], upcoming = [] }) {
    const next = plates.map((plate, i) => ensure(plate, depths[i]));
    const ahead = upcoming.find(({ plate, depth }) => !key(plate, depth));
    if (ahead) ensure(ahead.plate, ahead.depth);
    const keep = new Set([...plates, ...upcoming.map((item) => item.plate)]);
    for (const [plate, slot] of slots) if (!keep.has(plate)) { slot.gpu.destroy(); slots.delete(plate); }
    if (next.every((slot, i) => slot === pair[i])) return false;
    pair = next;
    views = next.map((slot) => slot.gpu.createView());
    return true;
  }
  return {
    update,
    get views() { return views; },
    lod(plateWidth, view, canvasWidth) { return Math.max(0, Math.log2((plateWidth / 960) * view.w / Math.max(1, canvasWidth))); },
    close() { for (const slot of slots.values()) slot.gpu.destroy(); slots.clear(); composer.close(); },
  };
}
