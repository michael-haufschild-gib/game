import { registerFirelight } from "./light-sheet.js";

// Gas burning behind the stove iron, seen through its mouths.
export const hearthEffect = {
  id: "hearth",
  fields: [["fireMouths", 2], ["fireTiles", 2]],
  shaders: ["effects/hearth/hearth"],
  hooks: { emission: "outgoingFire" },
  pack(buffer, block, frame) {
    registerFirelight(buffer, block.offset("fireMouths"), frame.state.firePrints);
  },
};
