import { frozenLens } from "./frozen.js";

// Ice over the backcloth: a lens of frozen breath that bends the wall behind.
export const frostEffect = {
  id: "frost",
  fields: [["iceLens"], ["iceLoad"]],
  shaders: ["cast/shades/frost"],
  hooks: { backdropLens: "throughFrost" },
  pack(buffer, block, frame) {
    frozenLens(buffer, frame.rooms, block.offset("iceLens"), frame.base);
  },
};
