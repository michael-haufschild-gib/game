import { createProjection } from "../../engine/projection.js";
import { canvasRenderer } from "./canvas-stage.js";
import { stageEffects } from "./stage-effects.js";
import { stageFrames } from "./stage-frame.js";

// The house's projector: the WebGPU stage with every registered effect, or
// the Canvas 2D projector of the same scenery when WebGPU is unavailable.
export function houseProjection(parent, plate, stage) {
  return createProjection(parent, {
    stage, effects: stageEffects, describe: stageFrames(stage),
    canvasRenderer: (canvas) => canvasRenderer(canvas, plate, stage),
  });
}
