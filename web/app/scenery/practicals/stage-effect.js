import { packFerry } from "./ferry.js";

// The ferry lantern is seen and cast only through its brass blades.
export const ferryEffect = {
  id: "ferry lantern",
  fields: [["ferryHood"], ["ferryBlades", 4]],
  shaders: ["scenery/practicals/ferry"],
  hooks: { lampOptics: "ferryOptics", lampHalo: "ferryHalo" },
  pack(buffer, block, frame) {
    packFerry(buffer, block.offset("ferryHood"), frame.sources);
  },
};
