import { getDevice } from "./device.js";
import { canvasRenderer } from "./fallback.js";
import { gpuRenderer } from "./gpu.js";

function freshCanvas(parent) {
  const canvas = document.createElement("canvas");
  canvas.className = "projection";
  canvas.setAttribute("aria-hidden", "true");
  parent.replaceChildren(canvas);
  return canvas;
}

export async function createProjection(parent, initialPlate,stage) {
  let canvas = freshCanvas(parent);
  const plate = initialPlate;
  let painter;
  let disposed = false;
  let device;
  const fallback = () => {
    canvas = freshCanvas(parent);
    painter = canvasRenderer(canvas, plate,stage);
    parent.dataset.renderer = painter.mode;
  };
  try {
    device = await getDevice();
    if (device) painter = await gpuRenderer(canvas, device, plate,stage);
  } catch (error) {
    console.warn("WebGPU stage initialization", error);
    device?.destroy();
  }
  if (!painter) fallback();
  else device.lost.then(() => {
    if (!disposed) { painter.close(); fallback(); }
  });
  parent.dataset.renderer = painter.mode;
  return {
    get ready() {return painter.ready ?? true;},
    get mode() { return painter.mode; },
    get canvas() { return canvas; },
    draw(view, state, setting) { painter.draw(view, state, state.surface, setting); },
    dispose() {
      disposed = true;
      painter.close();
      device?.destroy();
    },
  };
}
