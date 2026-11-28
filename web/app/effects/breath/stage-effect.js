import { writeMist } from "./optics.js";

// Breath and condensation thicken the air in cold rooms.
export const mistEffect = {
  id: "breath mist",
  fields: [["mistBounds"], ["mist", 12]],
  shaders: ["effects/breath/mist"],
  hooks: { airDensity: "dropletDepth" },
  pack(buffer, block, frame) {
    writeMist(buffer, block.offset("mistBounds"), frame.state.mist, frame.base);
  },
};
