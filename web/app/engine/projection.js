import { houseURL } from "../boot/paths.js";
import { frameCapacity } from "./core/capacity.js";
import { qualityFor, resolutionGovernor } from "./core/governor.js";
import { getDevice } from "./gpu/device.js";
import { stageRenderer } from "./renderer.js";

function freshCanvas(parent) {
  const canvas = document.createElement("canvas");
  canvas.className = "projection";
  canvas.setAttribute("aria-hidden", "true");
  parent.replaceChildren(canvas);
  return canvas;
}

async function boardFibre(renderer) {
  try {
    const response = await fetch(houseURL("assets/material/board-fibre.webp"));
    if (!response.ok) return;
    renderer.setPaper(await createImageBitmap(await response.blob()));
  } catch (error) {
    console.info("Board fibre unavailable; cards keep a plain surface.", error);
  }
}

// The WebGPU theatre. describe() is supplied by the game: it turns the
// journey's state into the plain frame description the renderer packs.
async function gpuPainter(canvas, device, { stage, effects, describe }) {
  const format = navigator.gpu.getPreferredCanvasFormat();
  const ctx = canvas.getContext("webgpu");
  ctx.configure({ device, format, alphaMode: "opaque" });
  const renderer = await stageRenderer(device, { stage, effects, format });
  boardFibre(renderer);
  const capacity = frameCapacity(device.queue);
  const governor = resolutionGovernor();
  const coarse = matchMedia("(pointer: coarse)").matches;
  let last = null, seed = 0;
  return {
    mode: "WebGPU",
    get ready() { return capacity.ready; },
    get scale() { return governor.scale; },
    draw(view, state, setting) {
      const now = performance.now();
      if (last !== null && !state.reducedMotion) governor.observe(now - last);
      last = now;
      seed = state.reducedMotion ? 0 : (seed + 1) % 4096;
      const quality = qualityFor(governor.scale, coarse);
      const frame = describe(view, state, setting, { quality, seed });
      const width = Math.max(1, Math.round(canvas.width * quality.scale));
      const height = Math.max(1, Math.round(canvas.height * quality.scale));
      renderer.render(frame, ctx.getCurrentTexture().createView(), width, height);
      capacity.submitted();
    },
    close() { ctx.unconfigure(); renderer.close(); },
  };
}

// WebGPU when the browser has it, the Canvas 2D projector otherwise. A lost
// device is replaced once (a driver reset); a second loss falls back.
export async function createProjection(parent, { stage, effects, describe, canvasRenderer }) {
  let canvas = freshCanvas(parent);
  let painter, device, disposed = false, restarts = 0;
  const fallback = () => {
    canvas = freshCanvas(parent);
    painter = canvasRenderer(canvas);
    parent.dataset.renderer = painter.mode;
  };
  async function start() {
    try {
      device = await getDevice();
      if (!device) return false;
      painter = await gpuPainter(canvas, device, { stage, effects, describe });
      device.lost.then((info) => lost(info));
      return true;
    } catch (error) {
      console.warn("WebGPU stage initialization", error);
      device?.destroy();
      return false;
    }
  }
  async function lost(info) {
    if (disposed) return;
    painter.close();
    canvas = freshCanvas(parent);
    if (info?.reason !== "destroyed" && restarts++ < 1 && await start()) return;
    fallback();
  }
  if (!await start()) fallback();
  parent.dataset.renderer = painter.mode;
  return {
    get ready() { return painter.ready ?? true; },
    get mode() { return painter.mode; },
    get canvas() { return canvas; },
    draw(view, state, setting) { painter.draw(view, state, setting); },
    dispose() {
      disposed = true;
      painter.close();
      device?.destroy();
    },
  };
}
